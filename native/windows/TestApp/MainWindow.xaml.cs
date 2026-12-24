using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Logos;
using Microsoft.Graphics.Canvas;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Windows.UI;

namespace TestApp;

public sealed partial class MainWindow : Window
{
    /// <summary>Set LITEDS_RENDERS to a folder to keep the images, for a visual check against the SVG files.</summary>
    private static readonly string? Renders = Environment.GetEnvironmentVariable("LITEDS_RENDERS");

    private readonly CanvasDevice device = new(forceSoftwareRenderer: true);

    public MainWindow() => InitializeComponent();

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            Properties();
            await EveryLogoDraws();
            await MonoUsesOneColor();
            App.Finish(null);
        }
        catch (Exception error)
        {
            App.Finish(error.ToString());
        }
    }

    private static void Check(bool ok, string message)
    {
        if (!ok) throw new InvalidOperationException(message);
    }

    private void Properties()
    {
        Check(LiteLogos.Github.Name == "GitHub", "Name");
        Check(Github.ActualHeight == 32 && Github.ActualWidth == 32, $"Default size is {Github.ActualWidth} x {Github.ActualHeight}");
        var scene = new LogoScene(LiteLogos.Github.Scene(LogoType.Wordmark));
        double width = 24 * scene.Width / scene.Height;
        Check(Wordmark.ActualHeight == 24 && Math.Abs(Wordmark.ActualWidth - width) <= 1, $"Wordmark is {Wordmark.ActualWidth} x {Wordmark.ActualHeight}");
        Check(AutomationProperties.GetName(Github) == "GitHub", "The brand is not the accessible name");
        Check(AutomationProperties.GetName(Wordmark) == "Our code", "Title is not the accessible name");
        Check(AutomationProperties.GetAccessibilityView(Decorative) == AccessibilityView.Raw, "A logo without a title is not hidden");
        LiteLogoData iconOnly = LiteLogos.All.First(logo => logo.Types is [LogoType.Icon]);
        Check(iconOnly.Scene(LogoType.Wordmark) == iconOnly.Scene(LogoType.Icon), "A missing type does not fall back");
    }

    private async Task EveryLogoDraws()
    {
        if (Renders is not null) Directory.CreateDirectory(Renders);
        Check(LiteLogos.All.Select(logo => logo.Slug).Distinct().Count() == LiteLogos.All.Count, "Slugs are not unique");
        var failures = new List<string>();
        foreach (LiteLogoData logo in LiteLogos.All)
        {
            foreach (LogoType type in logo.Types)
            {
                try
                {
                    using CanvasRenderTarget image = await Render(logo, type, Renders is null ? 32 : 128);
                    if (image.GetPixelBytes().All(value => value == 0)) failures.Add($"{logo.Slug} {type} is blank");
                    if (Renders is not null) await image.SaveAsync(Path.Combine(Renders, $"{type.ToString().ToLowerInvariant()}__{logo.Slug}.png"));
                }
                catch (Exception error)
                {
                    failures.Add($"{logo.Slug} {type}: {error.Message}");
                }
            }
        }
        Check(failures.Count == 0, string.Join('\n', failures));
    }

    private async Task MonoUsesOneColor()
    {
        Color red = Color.FromArgb(255, 255, 0, 0);
        using CanvasRenderTarget image = await Render(LiteLogos.Github, LogoType.Icon, 32, red);
        Color[] solid = image.GetPixelColors().Where(pixel => pixel.A == 255).ToArray();
        Check(solid.Length > 0 && solid.All(pixel => pixel == red), "Mono shows another color");
    }

    private async Task<CanvasRenderTarget> Render(LiteLogoData logo, LogoType type, float height, Color? tint = null)
    {
        var scene = new LogoScene(logo.Scene(type));
        float width = MathF.Max(1, MathF.Round(height * scene.Width / scene.Height));
        Dictionary<byte[], CanvasBitmap> pictures = await ScenePlayer.LoadPicturesAsync(device, scene);
        var target = new CanvasRenderTarget(device, width, height, 96);
        using CanvasDrawingSession session = target.CreateDrawingSession();
        using var player = new ScenePlayer(device, tint, pictures);
        session.Clear(Color.FromArgb(0, 0, 0, 0));
        player.Draw(session, scene, width, height);
        session.Flush();
        return target;
    }
}
