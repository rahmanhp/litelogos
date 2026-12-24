using System.IO.Compression;

namespace LiteDS.Logos;

/// <summary>The two kinds of logo a brand can have.</summary>
public enum LogoType
{
    /// <summary>The symbol on its own.</summary>
    Icon,

    /// <summary>The brand name, with the symbol when the brand uses both.</summary>
    Wordmark,
}

/// <summary>One brand of <see cref="LiteLogos"/>: its name and the logos it has.</summary>
public sealed class LiteLogoData
{
    private static readonly Lazy<ZipArchive> Scenes = new(() =>
        new ZipArchive(typeof(LiteLogoData).Assembly.GetManifestResourceStream("logos.zip")!, ZipArchiveMode.Read));

    private readonly bool hasIcon;
    private readonly bool hasWordmark;

    internal LiteLogoData(string name, string slug, bool mono, bool hasIcon, bool hasWordmark)
    {
        Name = name;
        Slug = slug;
        Mono = mono;
        this.hasIcon = hasIcon;
        this.hasWordmark = hasWordmark;
    }

    /// <summary>The brand name as the trademark is written, e.g. "GitHub".</summary>
    public string Name { get; }

    /// <summary>The name in URLs and files, e.g. "github".</summary>
    public string Slug { get; }

    /// <summary>Whether the logo has a one-color version.</summary>
    public bool Mono { get; }

    /// <summary>The types this brand has.</summary>
    public IReadOnlyList<LogoType> Types =>
        hasIcon && hasWordmark ? [LogoType.Icon, LogoType.Wordmark] : [hasIcon ? LogoType.Icon : LogoType.Wordmark];

    /// <inheritdoc/>
    public override string ToString() => Name;

    /// <summary>The scene of the asked type, or of the type the brand has.</summary>
    internal string Scene(LogoType type)
    {
        var folder = (type == LogoType.Wordmark ? hasWordmark : !hasIcon) ? "wordmark" : "icon";
        lock (Scenes)
        {
            using var reader = new StreamReader(Scenes.Value.GetEntry($"{folder}/{Slug}")!.Open());
            return reader.ReadToEnd();
        }
    }
}
