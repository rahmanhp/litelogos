package liteds.logos

import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

/**
 * Draws a brand logo.
 *
 * @param logo the brand, e.g. `LiteLogos.Github`.
 * @param type [LogoType.Icon] or [LogoType.Wordmark]. Falls back to the type the brand has.
 * @param size the height. The width follows the logo's proportions.
 * @param mono draws the logo in [color]. Only for logos whose [LiteLogoData.mono] is true; others keep their colors.
 * @param color the color of a mono logo, e.g. `LocalContentColor.current`.
 * @param title what a screen reader says: the brand name by default, "" makes the logo decorative.
 */
@Composable
public fun LiteLogo(
    logo: LiteLogoData,
    modifier: Modifier = Modifier,
    type: LogoType = LogoType.Icon,
    size: Dp = 32.dp,
    mono: Boolean = false,
    color: Color = Color.Black,
    title: String = logo.name,
) {
    val painter = rememberLogoPainter(logo, type, mono, color)
    val art = painter.intrinsicSize
    Image(
        painter = painter,
        contentDescription = title.ifEmpty { null },
        modifier = modifier.size(width = size * (art.width / art.height), height = size),
        contentScale = ContentScale.FillBounds,
    )
}

/** The logo as a [Painter], for `Image` and other places that take one. Its intrinsic size only gives the proportions. */
@Composable
public fun rememberLogoPainter(
    logo: LiteLogoData,
    type: LogoType = LogoType.Icon,
    mono: Boolean = false,
    color: Color = Color.Black,
): Painter {
    val scene = remember(logo, type) { LogoScene.parse(logo.scene(type)) }
    val tint = if (mono && logo.mono) color.toArgb() else null
    return remember(scene, tint) { LogoPainter(scene, tint) }
}

private class LogoPainter(private val scene: LogoScene, private val tint: Int?) : Painter() {
    private var cached: Bitmap? = null

    override val intrinsicSize: Size = Size(scene.width, scene.height)

    override fun DrawScope.onDraw() {
        drawIntoCanvas { canvas ->
            if (!scene.hasEffects) {
                scene.draw(canvas.nativeCanvas, size.width, size.height, tint)
                return@drawIntoCanvas
            }
            // Blurs are worked out in memory, so logos that have them are drawn once per size.
            val width = size.width.roundToInt()
            val height = size.height.roundToInt()
            if (width <= 0 || height <= 0) return@drawIntoCanvas
            val bitmap = cached?.takeIf { it.width == width && it.height == height }
                ?: scene.toBitmap(width, height, tint).also { cached = it }
            canvas.nativeCanvas.drawBitmap(bitmap, 0f, 0f, null)
        }
    }
}
