package liteds.logos

/** The two kinds of logo a brand can have. */
public enum class LogoType { Icon, Wordmark }

/** One brand of [LiteLogos]: its name and every logo it has. */
public class LiteLogoData internal constructor(
    /** The brand name as the trademark is written, e.g. "GitHub". */
    public val name: String,
    /** The name in URLs and files, e.g. "github". */
    public val slug: String,
    /** Whether the logo has a one-color version. */
    public val mono: Boolean,
    private val icon: String?,
    private val wordmark: String?,
) {
    /** The types this brand has. */
    public val types: List<LogoType>
        get() = listOfNotNull(LogoType.Icon.takeIf { icon != null }, LogoType.Wordmark.takeIf { wordmark != null })

    /** The scene of the asked type, or of the type the brand has. */
    internal fun scene(type: LogoType): String =
        checkNotNull((if (type == LogoType.Wordmark) wordmark else icon) ?: icon ?: wordmark)

    override fun equals(other: Any?): Boolean = other is LiteLogoData && other.slug == slug

    override fun hashCode(): Int = slug.hashCode()

    override fun toString(): String = "LiteLogoData($slug)"
}
