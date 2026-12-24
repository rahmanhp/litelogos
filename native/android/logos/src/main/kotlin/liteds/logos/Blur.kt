package liteds.logos

import android.graphics.Bitmap
import java.nio.ByteBuffer
import kotlin.math.ceil
import kotlin.math.exp

/** A Gaussian blur in place, the same on every Android version (RenderEffect needs Android 12). */
internal fun Bitmap.blur(sigma: Float) {
    if (sigma < 0.1f) return
    val radius = ceil(sigma * 3).toInt()
    val kernel = FloatArray(2 * radius + 1) { exp(-((it - radius) * (it - radius)) / (2 * sigma * sigma)) }
    val sum = kernel.sum()
    for (i in kernel.indices) kernel[i] /= sum

    // The buffer holds premultiplied colors, which is what a blur has to mix.
    val bytes = ByteArray(rowBytes * height)
    copyPixelsToBuffer(ByteBuffer.wrap(bytes))
    val pixels = FloatArray(bytes.size) { (bytes[it].toInt() and 0xFF).toFloat() }
    val half = FloatArray(bytes.size)
    pass(pixels, half, kernel, radius, lines = height, length = width, lineStep = rowBytes, step = 4)
    pass(half, pixels, kernel, radius, lines = width, length = height, lineStep = 4, step = rowBytes)
    for (i in bytes.indices) bytes[i] = (pixels[i] + 0.5f).toInt().toByte()
    copyPixelsFromBuffer(ByteBuffer.wrap(bytes))
}

private fun pass(from: FloatArray, to: FloatArray, kernel: FloatArray, radius: Int, lines: Int, length: Int, lineStep: Int, step: Int) {
    for (line in 0 until lines) {
        for (at in 0 until length) {
            val first = maxOf(0, at - radius)
            val last = minOf(length - 1, at + radius)
            for (channel in 0 until 4) {
                val start = line * lineStep + channel
                var value = 0f
                for (i in first..last) value += from[start + i * step] * kernel[i - at + radius]
                to[start + at * step] = value
            }
        }
    }
}
