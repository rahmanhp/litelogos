package liteds.logos

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.BlendMode
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffColorFilter
import android.graphics.PorterDuffXfermode
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.os.Build
import android.util.Base64
import androidx.compose.ui.graphics.asAndroidPath
import androidx.compose.ui.graphics.vector.PathParser
import kotlin.math.abs
import kotlin.math.sqrt

/** One step of a scene. The format is described in scripts/native/scene.ts of the Lite Logos repository. */
internal sealed interface Step {
    class Fill(val path: Path, val paint: Paint) : Step
    class Picture(val bitmap: Bitmap, val bounds: RectF) : Step
    class Transform(val matrix: Matrix, val steps: List<Step>) : Step
    class Clip(val path: Path, val steps: List<Step>) : Step
    class Layer(val opacity: Float, val blend: Int, val steps: List<Step>) : Step
    class Blur(val sigma: Float, val steps: List<Step>) : Step
    class Shadow(val shadows: List<ShadowStyle>, val inner: Boolean, val steps: List<Step>) : Step
    class Mask(val luminance: Boolean, val mask: List<Step>, val steps: List<Step>) : Step
}

internal class ShadowStyle(val dx: Float, val dy: Float, val sigma: Float, val color: Int)

/** A logo as drawing steps, in the units of its view box. */
internal class LogoScene(val width: Float, val height: Float, private val steps: List<Step>, val hasEffects: Boolean) {

    /** Draws the logo at 0,0, stretched to [width] × [height] pixels. [tint] replaces every color. */
    fun draw(canvas: Canvas, width: Float, height: Float, tint: Int? = null) {
        val matrix = Matrix().apply { setScale(width / this@LogoScene.width, height / this@LogoScene.height) }
        canvas.save()
        canvas.clipRect(0f, 0f, width, height)
        canvas.concat(matrix)
        ScenePlayer(width, height, tint).play(steps, canvas, matrix)
        canvas.restore()
    }

    fun toBitmap(width: Int, height: Int, tint: Int? = null): Bitmap =
        Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).also { draw(Canvas(it), width.toFloat(), height.toFloat(), tint) }

    companion object {
        fun parse(source: String): LogoScene {
            val records = source.split('|')
            val (width, height) = records[0].split(' ').map { it.toFloat() }
            val reader = SceneReader(records)
            return LogoScene(width, height, reader.group(), reader.hasEffects)
        }
    }
}

/** Draws steps on a canvas whose matrix is [matrix] on top of the place the logo is drawn at. */
private class ScenePlayer(private val width: Float, private val height: Float, private val tint: Int?) {
    private var inMask = false

    fun play(steps: List<Step>, canvas: Canvas, matrix: Matrix) {
        for (step in steps) {
            when (step) {
                is Step.Fill -> canvas.drawPath(step.path, painted(step.paint))
                is Step.Picture -> canvas.drawBitmap(step.bitmap, null, step.bounds, Paint(Paint.FILTER_BITMAP_FLAG))
                is Step.Transform -> {
                    canvas.save()
                    canvas.concat(step.matrix)
                    play(step.steps, canvas, Matrix(matrix).apply { preConcat(step.matrix) })
                    canvas.restore()
                }
                is Step.Clip -> if (step.path.isRect(RectF())) {
                    canvas.save()
                    canvas.clipPath(step.path)
                    play(step.steps, canvas, matrix)
                    canvas.restore()
                } else {
                    // clipPath leaves jagged edges on curves; cutting with a filled path is smooth.
                    canvas.saveLayer(null, null)
                    play(step.steps, canvas, matrix)
                    canvas.saveLayer(null, Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN) })
                    canvas.drawPath(step.path, Paint(Paint.ANTI_ALIAS_FLAG))
                    canvas.restore()
                    canvas.restore()
                }
                is Step.Layer -> {
                    canvas.saveLayer(null, Paint().apply { alpha = (step.opacity * 255).toInt(); blend(step.blend) })
                    play(step.steps, canvas, matrix)
                    canvas.restore()
                }
                is Step.Blur -> Offscreen(step.steps, step.sigma, matrix).draw(canvas, matrix, Paint(Paint.FILTER_BITMAP_FLAG))
                is Step.Shadow -> if (step.inner) innerShadow(step, canvas, matrix) else {
                    for (shadow in step.shadows) {
                        val paint = Paint(Paint.FILTER_BITMAP_FLAG)
                        paint.colorFilter = PorterDuffColorFilter(tint?.withAlphaOf(shadow.color) ?: shadow.color, PorterDuff.Mode.SRC_IN)
                        Offscreen(step.steps, shadow.sigma, matrix).draw(canvas, matrix, paint, shadow.dx, shadow.dy)
                    }
                    play(step.steps, canvas, matrix)
                }
                is Step.Mask -> {
                    canvas.saveLayer(null, null)
                    play(step.steps, canvas, matrix)
                    val paint = Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN) }
                    if (step.luminance) paint.colorFilter = ColorMatrixColorFilter(LUMINANCE_TO_ALPHA)
                    canvas.saveLayer(null, paint)
                    val outer = inMask
                    inMask = true
                    play(step.mask, canvas, matrix)
                    inMask = outer
                    canvas.restore()
                    canvas.restore()
                }
            }
        }
    }

    /** Fills what the blurred, shifted shape leaves uncovered inside the shape. */
    private fun innerShadow(step: Step.Shadow, canvas: Canvas, matrix: Matrix) {
        val shadow = step.shadows.single()
        canvas.saveLayer(null, null)
        play(step.steps, canvas, matrix)
        canvas.saveLayer(null, Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP) })
        canvas.drawColor(shadow.color)
        val cut = Paint(Paint.FILTER_BITMAP_FLAG).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_OUT) }
        Offscreen(step.steps, shadow.sigma, matrix).draw(canvas, matrix, cut, shadow.dx, shadow.dy)
        canvas.restore()
        canvas.restore()
    }

    private fun painted(paint: Paint): Paint =
        if (tint == null || inMask) paint else Paint(paint).apply { shader = null; color = tint.withAlphaOf(paint.color) }

    /** Steps drawn into a bitmap of their own and blurred. Strong blurs use a smaller bitmap; nobody can see it. */
    private inner class Offscreen(steps: List<Step>, sigma: Float, matrix: Matrix) {
        private val deviation = sigma * matrix.scale()
        private val shrink = maxOf(1f, deviation / 3f)
        private val margin = deviation * 3f + 1f
        private val bitmap = Bitmap.createBitmap(
            ((width + 2 * margin) / shrink).toInt() + 1,
            ((height + 2 * margin) / shrink).toInt() + 1,
            Bitmap.Config.ARGB_8888,
        )

        init {
            val placed = Matrix(matrix).apply {
                postTranslate(margin, margin)
                postScale(1 / shrink, 1 / shrink)
            }
            val canvas = Canvas(bitmap)
            canvas.concat(placed)
            // A nested blur sizes its own bitmap from the logo, so it gets the matrix without the shift.
            play(steps, canvas, matrix)
            bitmap.blur(deviation / shrink)
        }

        fun draw(canvas: Canvas, matrix: Matrix, paint: Paint, dx: Float = 0f, dy: Float = 0f) {
            val inverse = Matrix().also { matrix.invert(it) }
            canvas.save()
            canvas.translate(dx, dy)
            canvas.concat(inverse)
            canvas.drawBitmap(bitmap, null, RectF(-margin, -margin, bitmap.width * shrink - margin, bitmap.height * shrink - margin), paint)
            canvas.restore()
        }
    }
}

private val LUMINANCE_TO_ALPHA = ColorMatrix(
    floatArrayOf(0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0.2126f, 0.7152f, 0.0722f, 0f, 0f),
)

private fun Int.withAlphaOf(color: Int): Int {
    val alpha = (this ushr 24) * (color ushr 24) / 255
    return (this and 0xFFFFFF) or (alpha shl 24)
}

private fun Matrix.scale(): Float {
    val v = FloatArray(9).also(::getValues)
    return sqrt(abs(v[Matrix.MSCALE_X] * v[Matrix.MSCALE_Y] - v[Matrix.MSKEW_X] * v[Matrix.MSKEW_Y]))
}

/** Blend modes by their number in the scene. Before Android 10 the platform lacks some; darken is the closest. */
private fun Paint.blend(mode: Int) {
    if (mode == 0) return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        blendMode = when (mode) {
            1 -> BlendMode.MULTIPLY
            2 -> BlendMode.SCREEN
            3 -> BlendMode.DARKEN
            4 -> BlendMode.LIGHTEN
            else -> BlendMode.SOFT_LIGHT
        }
    } else {
        val closest = when (mode) {
            2 -> PorterDuff.Mode.SCREEN
            4 -> PorterDuff.Mode.LIGHTEN
            else -> PorterDuff.Mode.DARKEN
        }
        xfermode = PorterDuffXfermode(closest)
    }
}

/** Reads the records of a scene into steps. */
private class SceneReader(private val records: List<String>) {
    private var next = 1
    var hasEffects = false
        private set

    fun group(): List<Step> {
        val steps = mutableListOf<Step>()
        while (next < records.size) {
            val record = records[next++]
            if (record == "x" || record == "n") break
            steps += step(record[0], record.substring(2))
        }
        return steps
    }

    private fun step(kind: Char, body: String): Step = when (kind) {
        'f', 'e' -> {
            val (paint, path) = body.split(' ', limit = 2)
            Step.Fill(path(path, evenOdd = kind == 'e'), paint(paint))
        }
        's' -> {
            val (style, color, path) = body.split(' ', limit = 3)
            val (width, cap, join, miter) = numbers(style).toList()
            val paint = paint(color).apply {
                this.style = Paint.Style.STROKE
                strokeWidth = width
                strokeCap = arrayOf(Paint.Cap.BUTT, Paint.Cap.ROUND, Paint.Cap.SQUARE)[cap.toInt()]
                strokeJoin = arrayOf(Paint.Join.MITER, Paint.Join.ROUND, Paint.Join.BEVEL)[join.toInt()]
                strokeMiter = miter
            }
            Step.Fill(path(path, evenOdd = false), paint)
        }
        'p' -> {
            val (size, data) = body.split(' ', limit = 2)
            val (width, height) = numbers(size).toList()
            val bytes = Base64.decode(data, Base64.DEFAULT)
            Step.Picture(BitmapFactory.decodeByteArray(bytes, 0, bytes.size), RectF(0f, 0f, width, height))
        }
        't' -> Step.Transform(matrix(numbers(body)), group())
        'c', 'k' -> Step.Clip(path(body, evenOdd = kind == 'k'), group())
        'g' -> numbers(body).let { (opacity, blend) -> Step.Layer(opacity, blend.toInt(), group()) }
        'b' -> {
            hasEffects = true
            Step.Blur(body.toFloat(), group())
        }
        'd', 'i' -> {
            hasEffects = true
            val shadows = body.split(';').map {
                val (dx, dy, sigma, color) = it.split(',')
                ShadowStyle(dx.toFloat(), dy.toFloat(), sigma.toFloat(), color(color))
            }
            Step.Shadow(shadows, inner = kind == 'i', group())
        }
        'm' -> Step.Mask(luminance = body == "1", mask = group(), steps = group())
        else -> error("Unknown step $kind")
    }

    private fun numbers(text: String) = text.split(',').map { it.toFloat() }.toFloatArray()

    private fun matrix(v: FloatArray) = Matrix().apply { setValues(floatArrayOf(v[0], v[2], v[4], v[1], v[3], v[5], 0f, 0f, 1f)) }

    private fun path(data: String, evenOdd: Boolean): Path =
        PathParser().parsePathString(data).toPath().asAndroidPath().apply {
            fillType = if (evenOdd) Path.FillType.EVEN_ODD else Path.FillType.WINDING
        }

    private fun color(hex: String): Int {
        val value = hex.toLong(16)
        return (if (hex.length == 8) (value shr 8) or ((value and 0xFF) shl 24) else value or 0xFF000000).toInt()
    }

    private fun paint(text: String): Paint {
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        if (';' !in text) return paint.apply { color = color(text) }
        val parts = text.split(';')
        val at = numbers(parts[0].substring(1))
        val stops = parts.drop(1).map { it.split(',') }
        val colors = IntArray(stops.size) { color(stops[it][1]) }
        val offsets = FloatArray(stops.size) { stops[it][0].toFloat() }
        val linear = text[0] == 'L'
        // SVG paints a gradient without a length in its last color.
        if (stops.size < 2 || (linear && at[0] == at[2] && at[1] == at[3])) return paint.apply { color = colors.last() }
        paint.shader = if (linear) {
            LinearGradient(at[0], at[1], at[2], at[3], colors, offsets, Shader.TileMode.CLAMP)
        } else {
            RadialGradient(0f, 0f, 1f, colors, offsets, Shader.TileMode.CLAMP).apply { setLocalMatrix(matrix(at)) }
        }
        return paint
    }
}
