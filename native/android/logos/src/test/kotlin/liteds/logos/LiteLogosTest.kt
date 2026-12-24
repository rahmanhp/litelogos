package liteds.logos

import android.graphics.Bitmap
import androidx.compose.foundation.layout.Column
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.unit.dp
import java.io.File
import kotlin.math.roundToInt
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class LiteLogosTest {
    @get:Rule
    val compose = createComposeRule()

    /** Set LITEDS_RENDERS to a folder to keep the images, for a visual check against the SVG files. */
    private val renders = System.getProperty("liteds.renders")?.let(::File)?.apply { mkdirs() }

    private fun Bitmap.pixels() = IntArray(width * height).also { getPixels(it, 0, width, 0, 0, width, height) }

    @Test
    fun everyLogoDraws() {
        val blank = LiteLogos.all.flatMap { logo ->
            logo.types.filter { type ->
                val scene = LogoScene.parse(logo.scene(type))
                val height = if (renders == null) 32 else 128
                val bitmap = scene.toBitmap((height * scene.width / scene.height).roundToInt().coerceAtLeast(1), height)
                renders?.resolve("${type.name.lowercase()}__${logo.slug}.png")?.outputStream()?.use {
                    bitmap.compress(Bitmap.CompressFormat.PNG, 100, it)
                }
                bitmap.pixels().none { it ushr 24 > 0 }
            }.map { "${logo.slug} $it" }
        }
        assertEquals(emptyList<String>(), blank)
    }

    @Test
    fun monoUsesOneColor() {
        val red = 0xFFFF0000.toInt()
        for (logo in LiteLogos.all.filter { it.mono }) {
            val scene = LogoScene.parse(logo.scene(LogoType.Icon))
            val other = scene.toBitmap(32, 32, red).pixels().filter { it ushr 24 > 200 && it and 0xFFFFFF != 0xFF0000 }
            assertTrue("${logo.slug} has another color in mono", other.isEmpty())
        }
    }

    @Test
    fun slugsAreUnique() {
        assertEquals(LiteLogos.all.size, LiteLogos.all.map { it.slug }.toSet().size)
    }

    @Test
    fun componentKeepsProportionsAndName() {
        val scene = LogoScene.parse(LiteLogos.Github.scene(LogoType.Wordmark))
        compose.setContent {
            Column {
                LiteLogo(LiteLogos.Github, type = LogoType.Wordmark, size = 24.dp)
                LiteLogo(LiteLogos.Google, title = "Sign in with Google")
                LiteLogo(LiteLogos.Vercel, title = "")
            }
        }
        compose.onNodeWithContentDescription("GitHub").assertHeightIsEqualTo(24.dp).assertWidthIsEqualTo(24.dp * (scene.width / scene.height))
        compose.onNodeWithContentDescription("Sign in with Google").assertHeightIsEqualTo(32.dp)
        compose.onNodeWithContentDescription("Vercel").assertDoesNotExist()
    }
}
