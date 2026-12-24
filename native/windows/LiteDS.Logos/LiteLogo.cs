using Microsoft.Graphics.Canvas;
using Microsoft.Graphics.Canvas.UI;
using Microsoft.Graphics.Canvas.UI.Xaml;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.UI;

namespace LiteDS.Logos;

/// <summary>
/// Draws a brand logo:
/// <code>&lt;logos:LiteLogo Logo="{x:Bind logos:LiteLogos.Github}" Type="Wordmark" Size="24" /&gt;</code>
/// </summary>
public sealed partial class LiteLogo : UserControl
{
    /// <summary>Identifies <see cref="Logo"/>.</summary>
    public static readonly DependencyProperty LogoProperty = Register(nameof(Logo), typeof(LiteLogoData), null);

    /// <summary>Identifies <see cref="Type"/>.</summary>
    public static readonly DependencyProperty TypeProperty = Register(nameof(Type), typeof(LogoType), LogoType.Icon);

    /// <summary>Identifies <see cref="Size"/>.</summary>
    public static readonly DependencyProperty SizeProperty = Register(nameof(Size), typeof(double), 32d);

    /// <summary>Identifies <see cref="Mono"/>.</summary>
    public static readonly DependencyProperty MonoProperty = Register(nameof(Mono), typeof(bool), false);

    /// <summary>Identifies <see cref="Title"/>.</summary>
    public static readonly DependencyProperty TitleProperty = Register(nameof(Title), typeof(string), null);

    private LogoScene? scene;
    private CanvasControl? canvas;
    private Dictionary<byte[], CanvasBitmap> pictures = [];

    /// <summary>Creates a logo; set <see cref="Logo"/> to choose the brand.</summary>
    public LiteLogo()
    {
        IsTabStop = false;
        Loaded += (_, _) => Show();
        Unloaded += (_, _) => Hide();
        ActualThemeChanged += (_, _) => canvas?.Invalidate();
        RegisterPropertyChangedCallback(ForegroundProperty, (_, _) => canvas?.Invalidate());
    }

    /// <summary>The brand, e.g. <see cref="LiteLogos.Github"/>.</summary>
    public LiteLogoData? Logo
    {
        get => (LiteLogoData?)GetValue(LogoProperty);
        set => SetValue(LogoProperty, value);
    }

    /// <summary>Icon (default) or wordmark. Falls back to the type the brand has.</summary>
    public LogoType Type
    {
        get => (LogoType)GetValue(TypeProperty);
        set => SetValue(TypeProperty, value);
    }

    /// <summary>The height, 32 by default. The width follows the logo's proportions.</summary>
    public double Size
    {
        get => (double)GetValue(SizeProperty);
        set => SetValue(SizeProperty, value);
    }

    /// <summary>
    /// Draws the logo in the <see cref="Control.Foreground"/> color. Only for logos whose <see cref="LiteLogoData.Mono"/>
    /// is true; others keep their colors.
    /// </summary>
    public bool Mono
    {
        get => (bool)GetValue(MonoProperty);
        set => SetValue(MonoProperty, value);
    }

    /// <summary>What a screen reader says: the brand name by default, "" makes the logo decorative.</summary>
    public string? Title
    {
        get => (string?)GetValue(TitleProperty);
        set => SetValue(TitleProperty, value);
    }

    /// <inheritdoc/>
    protected override AutomationPeer OnCreateAutomationPeer() => new Peer(this);

    private static DependencyProperty Register(string name, Type type, object? value) =>
        DependencyProperty.Register(name, type, typeof(LiteLogo), new PropertyMetadata(value, (o, _) => ((LiteLogo)o).Update()));

    private void Update()
    {
        scene = Logo is { } logo ? new LogoScene(logo.Scene(Type)) : null;
        pictures = [];
        Height = Size;
        Width = scene is null ? 0 : Size * scene.Width / scene.Height;
        var title = Title ?? Logo?.Name ?? "";
        AutomationProperties.SetName(this, title);
        AutomationProperties.SetAccessibilityView(this, title.Length == 0 ? AccessibilityView.Raw : AccessibilityView.Content);
        if (canvas is { ReadyToDraw: true }) LoadPictures(canvas);
        canvas?.Invalidate();
    }

    private void Show()
    {
        if (canvas is not null) return;
        canvas = new CanvasControl();
        AutomationProperties.SetAccessibilityView(canvas, AccessibilityView.Raw);
        canvas.CreateResources += (sender, _) => LoadPictures(sender);
        canvas.Draw += Draw;
        Content = canvas;
    }

    /// <summary>A Win2D control has to be taken out by hand, or it is never freed.</summary>
    private void Hide()
    {
        canvas?.RemoveFromVisualTree();
        canvas = null;
        Content = null;
    }

    private async void LoadPictures(CanvasControl target)
    {
        if (scene is not { } current || !ScenePlayer.Pictures(current.Steps).Any()) return;
        try
        {
            var loaded = await ScenePlayer.LoadPicturesAsync(target.Device, current);
            if (scene != current || canvas != target) return;
            pictures = loaded;
            target.Invalidate();
        }
        catch (Exception error) when (target.Device.IsDeviceLost(error.HResult))
        {
            // The control makes a new device and asks for the resources again.
        }
    }

    private void Draw(CanvasControl sender, CanvasDrawEventArgs args)
    {
        if (scene is null || sender.ActualHeight <= 0) return;
        Color? tint = Mono && Logo!.Mono ? (Foreground as SolidColorBrush)?.Color ?? Microsoft.UI.Colors.Black : null;
        using var player = new ScenePlayer(sender, tint, pictures);
        player.Draw(args.DrawingSession, scene, (float)sender.ActualWidth, (float)sender.ActualHeight);
        args.DrawingSession.Flush();
    }

    private sealed partial class Peer(LiteLogo owner) : FrameworkElementAutomationPeer(owner)
    {
        protected override AutomationControlType GetAutomationControlTypeCore() => AutomationControlType.Image;

        protected override string GetClassNameCore() => nameof(LiteLogo);
    }
}
