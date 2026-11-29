"""Build the dashboard's vector Lottie from one cup revolving about its vertical axis."""
import json
from math import acos, cos, pi, radians, sin, sqrt, tan, tau
from pathlib import Path

SIZE = 200
FRAMES = 192
STEP = 4
TILT = radians(9)
OUT = Path(__file__).resolve().parents[1] / "assets/animations/dashboard-trophy-turn.json"


def angle(frame):
    return tau * (frame % FRAMES) / FRAMES


def project(radius, height, azimuth):
    """Orthographic camera slightly above the rim. Azimuth zero faces the viewer."""
    return (100 + radius * sin(azimuth),
            height * cos(TILT) + radius * cos(azimuth) * sin(TILT))


def prop(value):
    return {"a": 0, "k": value}


def rgb(color):
    return [round(int(color[i:i+2], 16) / 255, 3) for i in (0, 2, 4)]


def sample(fn, end=FRAMES):
    # Collinear timing handles give constant angular velocity, including the seam.
    keys = []
    for t in range(0, end + 1, STEP):
        value = fn(t)
        # Lottie takes color channels directly and wraps a Bezier path in an array.
        keys.append({"t": t, "s": value if isinstance(value, list) else [value],
                     "o": {"x": .33, "y": .33}, "i": {"x": .67, "y": .67}})
    return {"a": 1, "k": keys}


def coords(point):
    return [round(v, 2) + 0 for v in point]


def path(knots, closed=True):
    """Each knot contains its vertex and optional incoming/outgoing control points."""
    vertices, incoming, outgoing = [], [], []
    for knot in knots:
        vertex = knot[:2]
        vertices.append(coords(vertex))
        for dest, offset in ((incoming, 2), (outgoing, 4)):
            control = knot[offset:offset+2] or vertex
            dest.append(coords((control[0] - vertex[0], control[1] - vertex[1])))
    return {"v": vertices, "i": incoming, "o": outgoing, "c": closed}


def shape(knots, closed=True):
    return {"ty": "sh", "ks": prop(path(knots, closed))}


def moving(fn, end=FRAMES, closed=True):
    return {"ty": "sh", "ks": sample(lambda t: path(fn(angle(t)), closed), end)}


def ellipse(x, y, rx, ry):
    return {"ty": "el", "p": prop([x, y]), "s": prop([2*rx, 2*ry])}


def fill(color):
    return {"ty": "fl", "c": prop(rgb(color)), "o": prop(100), "r": 1}


def gradient(start, end, stops, width=None):
    values = [v for position, color in stops for v in (position, *rgb(color))]
    style = {"ty": "gf", "t": 1, "s": prop(start), "e": prop(end), "o": prop(100),
             "g": {"p": len(stops), "k": prop(values)}, "r": 1}
    if width is not None:
        style.update(ty="gs", w=prop(width), lc=2, lj=2)
    return style


identity = {"p": prop([0, 0]), "a": prop([0, 0]), "s": prop([100, 100]),
            "r": prop(0), "o": prop(100)}


def group(name, contour, *styles):
    return {"ty": "gr", "nm": name, "it": [contour, *styles, {"ty": "tr", **identity}]}


def drawing(name, groups):
    return {"ty": 4, "nm": name, "ks": identity, "shapes": list(reversed(groups)),
            "ip": 0, "op": FRAMES, "st": 0, "sr": 1, "ao": 0}


def instance(asset, start, first, last):
    return {"ty": 0, "nm": asset, "refId": asset, "w": SIZE, "h": SIZE, "ks": identity,
            "st": start, "ip": first, "op": last, "sr": 1}


assets = []


def reusable(name, groups):
    assets.append({"id": name, "layers": [dict(drawing(name, groups), ind=1)]})


def repeat_visible(name, start, length):
    # Same geometry and clock on both sides of the composition's loop boundary.
    copies = []
    for origin in (start - FRAMES, start, start + FRAMES):
        first, last = max(0, origin), min(FRAMES, origin + length)
        if first < last:
            copies.append(instance(name, origin, first, last))
    return copies


metal = [(0, "8e5624"), (.12, "c28b43"), (.24, "efc776"), (.32, "ffedaf"),
         (.43, "ebbd67"), (.62, "c79247"), (.74, "b98039"), (.89, "e9bc6e"), (1, "946025")]
rim_metal = [(0, "966228"), (.18, "efc577"), (.33, "fff2b9"), (.63, "d5a557"),
             (.82, "efd493"), (1, "a77132")]


def turned_part(name, knots, left, right, stops=metal):
    return group(name, shape(knots), gradient([left, 0], [right, 0], stops))


# This profile is shared by the silhouette, the engraving and the handle welds.
# The bowl is an ellipsoid of revolution from its lip to its collar.
def bowl_radius(h):
    return 55 * sqrt(max(0, 1 - ((h - 18) / 101) ** 2))


def bowl_point(h, azimuth):
    # At this latitude, the elevated camera sees a little less than a hemisphere.
    radius = bowl_radius(h)
    slope = -(55**2) * (h-18) / (101**2 * radius)
    horizon = acos(-slope * tan(TILT))
    return project(radius, h, max(-horizon, min(horizon, azimuth)))


# Handle knots are cubic control points on a single vertical radial plane.
# Submerge each weld slightly into the metal's surface.
handle_knots = [
    (bowl_radius(37)-.8, 37, bowl_radius(37)-.8, 37, 59, 37),
    (73, 30, 65, 30, 82, 30),
    (85, 43, 85, 34, 85, 56),
    (70, 69, 80, 61, 60, 78),
    (bowl_radius(82)-.5, 82, 52, 82, bowl_radius(82)-.5, 82),
]


def handle_curve(phase):
    azimuth = pi/2 - phase

    def point(r, h):
        # The handle bows gently out of its mounting plane between its two welds.
        bow = .0025 * max(0, (r - bowl_radius(min(h, 82))))**2
        return (100 + r*sin(azimuth) + bow*cos(azimuth),
                h*cos(TILT) + (r*cos(azimuth) - bow*sin(azimuth))*sin(TILT))

    return [[v for i in (0, 2, 4) for v in point(k[i], k[i+1])] for k in handle_knots]


tube = moving(handle_curve, closed=False)
handle_colors = [(0, "b58140"), (.14, "ffe4a0"), (.27, "e3b561"), (.48, "bf873b"),
                 (.7, "edc87d"), (.9, "cd9749"), (1, "a9702e")]
# Narrow polish over a solid cast rim. Both strokes follow the exact same path.
polish = group("Tube reflection", tube, gradient([0, 26], [0, 91], [
    (0, "edc983"), (.23, "fff0be"), (.52, "d0a057"), (.77, "f8da93"), (1, "cd994f")], 1.25))
polish["it"][-1]["p"] = prop([-.7, -.8])
reusable("Handle", [group("Cast gold", tube,
    gradient([0, 24], [0, 93], handle_colors, 4.6),
    gradient([0, 23], [0, 94], [(0, "95642e"), (.42, "a26c2e"), (1, "8e5925")], 7.4)), polish])

layers = []
for start in (0, FRAMES//2):
    layers += repeat_visible("Handle", start, FRAMES)

# A hexagonal brass foot. Draw the lid once, then only the three visible facets.
foot_radius = 38
lid = moving(lambda turn: [project(foot_radius, 169, -turn + i*tau/6) for i in range(6)])
layers.append(drawing("Plinth top", [group("Brushed top", lid, gradient([65, 164], [138, 179], rim_metal))]))


def facet(phase, top=169, bottom=180):
    normal = pi/2 - phase
    return [project(r, h, normal + delta)
            for r, h, delta in [(38, top, -pi/6), (38, top, pi/6),
                                 (38, bottom, pi/6), (38, bottom, -pi/6)]]


def facet_color(t):
    # Fixed studio light to the left. Neighbouring faces catch it in turn.
    normal = pi/2 - angle(t)
    light = max(0, cos(normal + .78))
    return [round(a + (b-a)*light, 3) for a,b in zip(rgb("84532b"), rgb("d1a15b"))]


face_paint = fill("ac7d42")
face_paint["c"] = sample(facet_color, FRAMES//2)
reusable("Foot facet", [
    group("Brass face", moving(facet, FRAMES//2), face_paint),
    group("Bevel", moving(lambda a: facet(a, top=178.3), FRAMES//2),
          gradient([62, 179], [138, 179], [(0, "c99b60"), (.45, "b1844f"), (1, "80552f")]))
])
# Equally spaced facets share the lid's angular velocity.
for i in range(6):
    layers += repeat_visible("Foot facet", i*FRAMES//6, FRAMES//2)

body = [
    turned_part("Foot moulding", [(72, 161), (128, 161), (129, 166), (129, 169, 129, 168, 125, 175),
        (71, 169, 74, 175, 71, 168)], 71, 129),
    group("Foot bevel", ellipse(100, 161, 28, 4.6), gradient([72, 157], [122, 165], rim_metal)),
    turned_part("Pedestal", [(91, 111), (109, 111), (112, 120, 111, 118, 113, 124),
        (107, 130, 109, 127, 105, 142), (110, 148, 108, 146, 115, 155),
        (125, 158, 120, 156, 127, 160), (123, 163, 126, 162, 114, 166),
        (77, 163, 86, 166, 74, 162), (75, 158, 73, 160, 80, 156),
        (90, 148, 85, 155, 92, 146), (93, 130, 95, 142, 91, 127),
        (88, 120, 87, 124, 89, 118)], 75, 125),
    group("Stem collar", ellipse(100, 122, 13, 3.5), gradient([87, 120], [113, 123], rim_metal)),
]

# Sample the true visible outline on the ellipsoid, including camera elevation.
heights = list(range(18, 116, 3))
rim_y = 18*cos(TILT)
outline = [bowl_point(h, -pi/2) for h in heights]
outline += [(90, 116), (100, 119), (110, 116)]
outline += [bowl_point(h, pi/2) for h in reversed(heights)]
body.append(turned_part("Spun bowl", outline, 45, 155))
body += [
    turned_part("Rolled lip", [(42, rim_y), (158, rim_y), (157, rim_y+3, 158, rim_y+2, 152, rim_y+12),
        (43, rim_y+3, 48, rim_y+12, 42, rim_y+2)], 42, 158, rim_metal),
    group("Rim", ellipse(100, rim_y, 58, 9.1), gradient([42, 12], [158, 24], rim_metal)),
    group("Inside", ellipse(100, rim_y-.3, 53.8, 6.05), gradient([90, 11], [94, 25], [
        (0, "98652e"), (.3, "bc873f"), (.7, "deb063"), (1, "fae0a0")])),
]
layers.append(drawing("Cup and pedestal", body))


# A fluted lower bowl and a front-only die-struck star wrap around the same
# curved surface. The horizon clamp lets each detail disappear edge first.
def wrapped(points, phase):
    return [bowl_point(h, pi/2 - phase + x/bowl_radius(h)) for x,h in points]


def lathe_detail(name, outline, paint, half_extent=0):
    # Wider designs start before the centre reaches the visible hemisphere.
    start = -half_extent
    length = FRAMES//2 + 2*half_extent
    contour = moving(lambda p: wrapped(outline, p + tau*start/FRAMES), length)
    return group(name, contour, paint)


flute = [(0, 84), (1.9, 89), (2.1, 95), (1.3, 102), (0, 109),
         (-1.3, 102), (-2.1, 95), (-1.9, 89)]
reusable("Flute", [lathe_detail("Chased groove", flute, fill("c48e46"))])
for i in range(8):
    layers += repeat_visible("Flute", i*FRAMES//8, FRAMES//2)


def oval(rx, ry, cy, sides=24):
    return [(rx*cos(tau*i/sides), cy+ry*sin(tau*i/sides)) for i in range(sides)]


mounts = [lathe_detail("Upper weld", oval(5.6, 4.9, 37, 12), gradient([92, 39], [92, 45], [(0, "edc878"), (1, "b37d38")])),
          lathe_detail("Lower weld", oval(4.8, 4.1, 82, 12), gradient([92, 84], [92, 89], [(0, "eac070"), (1, "b37d38")]))]
reusable("Handle mounts", mounts)
for start in (0, FRAMES//2):
    layers += repeat_visible("Handle mounts", start, FRAMES//2)


star = []
for i in range(10):
    r = 10.3 if i%2 == 0 else 4.6
    a = tau*i/10 - pi/2
    star.append((r*cos(a), 58 + r*sin(a)))
medal = [lathe_detail("Raised edge", oval(16, 15, 58), fill("af7b39"), 12),
         lathe_detail("Gold seal", oval(14.9, 13.9, 57.7), gradient([46, 55], [152, 59], rim_metal), 12),
         lathe_detail("Stamped star", star, fill("a26c30"), 12)]
reusable("Star seal", medal)
layers += repeat_visible("Star seal", -FRAMES//4 - 12, FRAMES//2 + 24)

# Near handles pass in front of the engraving, far handles stay behind the bowl.
# A short blend at each silhouette softens the partially embedded welds.
for start in (0, FRAMES//2):
    for item in repeat_visible("Handle", start, FRAMES):
        item["ks"] = {**identity, "o": {"a": 1, "k": [
            {"t": t + item["st"], "s": [opacity], "i": {"x": [.67], "y": [.67]},
             "o": {"x": [.33], "y": [.33]}} for t,opacity in
            [(0, 0), (STEP, 100), (FRAMES//2 - STEP, 100), (FRAMES//2, 0), (FRAMES, 0)]
        ]}}
        layers.append(item)

animation = {"v": "5.13.0", "nm": "Gold trophy on a turntable", "fr": 30, "ip": 0,
             "op": FRAMES, "w": SIZE, "h": SIZE, "ddd": 0, "assets": assets,
             "layers": [dict(layer, ind=i) for i, layer in enumerate(reversed(layers), 1)]}
OUT.write_text(json.dumps(animation, separators=(",", ":")) + "\n")
