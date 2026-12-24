using System.Globalization;
using System.Numerics;
using Microsoft.Graphics.Canvas;
using Microsoft.Graphics.Canvas.Brushes;
using Microsoft.Graphics.Canvas.Effects;
using Microsoft.Graphics.Canvas.Geometry;
using Windows.UI;

namespace LiteDS.Logos;

/// <summary>Draws a scene with Win2D. Dispose it once the drawing session it drew in is done.</summary>
internal sealed class ScenePlayer(ICanvasResourceCreator creator, Color? tint, IReadOnlyDictionary<byte[], CanvasBitmap> pictures) : IDisposable
{
    private readonly ICanvasResourceCreator device = creator;
    private readonly List<IDisposable> used = [];
    private bool inMask;

    /// <summary>The bitmaps in a scene, decoded; most logos have none.</summary>
    internal static async Task<Dictionary<byte[], CanvasBitmap>> LoadPicturesAsync(ICanvasResourceCreator device, LogoScene scene)
    {
        var loaded = new Dictionary<byte[], CanvasBitmap>();
        foreach (var picture in Pictures(scene.Steps))
        {
            using var stream = new MemoryStream(picture.Data);
            loaded[picture.Data] = await CanvasBitmap.LoadAsync(device, stream.AsRandomAccessStream());
        }
        return loaded;
    }

    internal static IEnumerable<Step.Picture> Pictures(IEnumerable<Step> steps) =>
        steps.SelectMany(step => step switch
        {
            Step.Picture picture => [picture],
            Step.Transform group => Pictures(group.Steps),
            Step.Clip group => Pictures(group.Steps),
            Step.Layer group => Pictures(group.Steps),
            Step.Mask group => Pictures(group.Steps),
            _ => [],
        });

    /// <summary>Draws the logo at 0,0, stretched to the given size.</summary>
    internal void Draw(CanvasDrawingSession session, LogoScene scene, float width, float height)
    {
        var image = Compose(scene.Steps, Matrix3x2.CreateScale(width / scene.Width, height / scene.Height));
        using (session.CreateLayer(1, new Windows.Foundation.Rect(0, 0, width, height))) session.DrawImage(image);
    }

    public void Dispose()
    {
        foreach (var item in used) item.Dispose();
        used.Clear();
    }

    private T Use<T>(T item)
        where T : IDisposable
    {
        used.Add(item);
        return item;
    }

    /// <summary>The steps as an image. The matrix goes from the units of the steps to the place they are drawn at.</summary>
    private ICanvasImage Compose(List<Step> steps, Matrix3x2 matrix)
    {
        var sheet = new Sheet(this);
        Play(steps, matrix, sheet);
        return sheet.Finish();
    }

    private void Play(List<Step> steps, Matrix3x2 matrix, Sheet sheet)
    {
        var scale = MathF.Sqrt(MathF.Abs(matrix.GetDeterminant()));
        foreach (var step in steps)
        {
            switch (step)
            {
                case Step.Fill fill:
                    sheet.Session.Transform = matrix;
                    sheet.Session.FillGeometry(Geometry(fill.Path, fill.EvenOdd), Brush(fill.Paint));
                    break;
                case Step.Stroke stroke:
                    var cap = (CanvasCapStyle[])[CanvasCapStyle.Flat, CanvasCapStyle.Round, CanvasCapStyle.Square];
                    var join = (CanvasLineJoin[])[CanvasLineJoin.Miter, CanvasLineJoin.Round, CanvasLineJoin.Bevel];
                    var style = Use(new CanvasStrokeStyle
                    {
                        StartCap = cap[stroke.Cap],
                        EndCap = cap[stroke.Cap],
                        LineJoin = stroke.Join == 0 ? CanvasLineJoin.MiterOrBevel : join[stroke.Join],
                        MiterLimit = stroke.Miter,
                    });
                    sheet.Session.Transform = matrix;
                    sheet.Session.DrawGeometry(Geometry(stroke.Path, false), Brush(stroke.Paint), stroke.Width, style);
                    break;
                case Step.Picture picture:
                    if (!pictures.TryGetValue(picture.Data, out var bitmap)) break;
                    sheet.Session.Transform = matrix;
                    sheet.Session.DrawImage(
                        bitmap, new Windows.Foundation.Rect(0, 0, picture.Width, picture.Height), bitmap.Bounds, 1, CanvasImageInterpolation.HighQualityCubic);
                    break;
                case Step.Transform group:
                    Play(group.Steps, group.Matrix * matrix, sheet);
                    break;
                case Step.Clip group:
                {
                    var content = Compose(group.Steps, matrix);
                    sheet.Session.Transform = matrix;
                    using (sheet.Session.CreateLayer(1, Geometry(group.Path, group.EvenOdd))) sheet.Draw(content);
                    break;
                }
                case Step.Layer group:
                {
                    ICanvasImage content = Compose(group.Steps, matrix);
                    if (group.Opacity < 1) content = Use(new OpacityEffect { Source = content, Opacity = group.Opacity });
                    if (group.Blend == 0) sheet.Draw(content);
                    else sheet.Blend(content, group.Blend);
                    break;
                }
                case Step.Blur group:
                    sheet.Draw(Blurred(Compose(group.Steps, matrix), group.Sigma * scale));
                    break;
                case Step.Shadows group:
                {
                    var content = Compose(group.Steps, matrix);
                    foreach (var shadow in group.List)
                    {
                        var cast = Use(new ShadowEffect { Source = content, BlurAmount = shadow.Sigma * scale, ShadowColor = Tinted(shadow.Color) });
                        sheet.Draw(cast, Vector2.TransformNormal(shadow.Offset, matrix));
                    }
                    sheet.Draw(content);
                    break;
                }
                case Step.InnerShadow group:
                {
                    // The color, kept inside the shape and cut by the shifted, blurred shape.
                    var content = Compose(group.Steps, matrix);
                    var inside = Use(new AlphaMaskEffect { Source = Use(new ColorSourceEffect { Color = Tinted(group.Shadow.Color) }), AlphaMask = content });
                    var cut = Use(new Transform2DEffect
                    {
                        Source = Blurred(content, group.Shadow.Sigma * scale),
                        TransformMatrix = Matrix3x2.CreateTranslation(Vector2.TransformNormal(group.Shadow.Offset, matrix)),
                    });
                    sheet.Draw(content);
                    sheet.Draw(Use(new CompositeEffect { Mode = CanvasComposite.DestinationOut, Sources = { inside, cut } }));
                    break;
                }
                case Step.Mask group:
                {
                    var outer = inMask;
                    inMask = true;
                    ICanvasImage shape = Compose(group.Shape, matrix);
                    inMask = outer;
                    if (group.Luminance) shape = Use(new LuminanceToAlphaEffect { Source = shape });
                    sheet.Draw(Use(new AlphaMaskEffect { Source = Compose(group.Steps, matrix), AlphaMask = shape }));
                    break;
                }
            }
        }
    }

    private ICanvasImage Blurred(ICanvasImage image, float sigma) =>
        Use(new GaussianBlurEffect { Source = image, BlurAmount = sigma, BorderMode = EffectBorderMode.Soft, Optimization = EffectOptimization.Quality });

    private Color Tinted(Color color) =>
        tint is { } one && !inMask ? Color.FromArgb((byte)(one.A * color.A / 255), one.R, one.G, one.B) : color;

    private ICanvasBrush Brush(Paint paint)
    {
        if (tint is { } one && !inMask && paint is not Paint.Solid) return Use(new CanvasSolidColorBrush(device, one));
        switch (paint)
        {
            case Paint.Linear linear:
                return Use(new CanvasLinearGradientBrush(device, Stops(linear.Stops)) { StartPoint = linear.Start, EndPoint = linear.End });
            case Paint.Radial radial:
                return Use(new CanvasRadialGradientBrush(device, Stops(radial.Stops)) { RadiusX = 1, RadiusY = 1, Transform = radial.Matrix });
            default:
                return Use(new CanvasSolidColorBrush(device, Tinted(((Paint.Solid)paint).Color)));
        }
    }

    private static CanvasGradientStop[] Stops(List<(float Offset, Color Color)> stops) =>
        stops.Select(stop => new CanvasGradientStop { Position = stop.Offset, Color = stop.Color }).ToArray();

    /// <summary>Reads relative m, l, h, v, c, q and z commands.</summary>
    private CanvasGeometry Geometry(string path, bool evenOdd)
    {
        using var builder = new CanvasPathBuilder(device);
        builder.SetFilledRegionDetermination(evenOdd ? CanvasFilledRegionDetermination.Alternate : CanvasFilledRegionDetermination.Winding);
        Vector2 here = default, start = default;
        var open = false;
        Span<float> v = stackalloc float[6];
        for (var at = 0; at < path.Length;)
        {
            var command = path[at++];
            var count = 0;
            while (at < path.Length && path[at] < 'a')
            {
                if (path[at] == ' ') at++;
                var from = at++;
                while (at < path.Length && path[at] is '.' or (>= '0' and <= '9')) at++;
                v[count++] = float.Parse(path.AsSpan(from, at - from), NumberStyles.Float, CultureInfo.InvariantCulture);
            }
            if (command == 'm')
            {
                if (open) builder.EndFigure(CanvasFigureLoop.Open);
                here = start = here + new Vector2(v[0], v[1]);
                open = false;
                continue;
            }
            if (command == 'z')
            {
                if (open) builder.EndFigure(CanvasFigureLoop.Closed);
                here = start;
                open = false;
                continue;
            }
            if (!open) builder.BeginFigure(here);
            open = true;
            var origin = here;
            here += command switch
            {
                'h' => new(v[0], 0),
                'v' => new(0, v[0]),
                _ => new(v[count - 2], v[count - 1]),
            };
            if (command == 'c') builder.AddCubicBezier(origin + new Vector2(v[0], v[1]), origin + new Vector2(v[2], v[3]), here);
            else if (command == 'q') builder.AddQuadraticBezier(origin + new Vector2(v[0], v[1]), here);
            else builder.AddLine(here);
        }
        if (open) builder.EndFigure(CanvasFigureLoop.Open);
        return Use(CanvasGeometry.CreatePath(builder));
    }

    /// <summary>What has been drawn so far. A blend mode needs that as an image, so it starts a new command list.</summary>
    private sealed class Sheet
    {
        private readonly ScenePlayer player;
        private CanvasCommandList list;

        internal Sheet(ScenePlayer player)
        {
            this.player = player;
            list = player.Use(new CanvasCommandList(player.device));
            Session = list.CreateDrawingSession();
        }

        internal CanvasDrawingSession Session { get; private set; }

        internal void Draw(ICanvasImage image, Vector2 offset = default)
        {
            Session.Transform = Matrix3x2.Identity;
            Session.DrawImage(image, offset);
        }

        internal void Blend(ICanvasImage image, int mode)
        {
            var modes = (BlendEffectMode[])[default, BlendEffectMode.Multiply, BlendEffectMode.Screen, BlendEffectMode.Darken, BlendEffectMode.Lighten, BlendEffectMode.SoftLight];
            var blended = player.Use(new BlendEffect { Background = Finish(), Foreground = image, Mode = modes[mode] });
            list = player.Use(new CanvasCommandList(player.device));
            Session = list.CreateDrawingSession();
            Draw(blended);
        }

        internal ICanvasImage Finish()
        {
            Session.Dispose();
            return list;
        }
    }
}
