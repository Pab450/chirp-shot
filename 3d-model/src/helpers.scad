// Small geometry helpers shared by the parts. They take every dimension as an argument,
// so they never depend on params.scad.

// 2D rectangle centred on the origin, with rounded corners.
module rounded_rect(size, radius) {
    r = min(radius, size[0] / 2 - 0.01, size[1] / 2 - 0.01);
    offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r], center = true);
}

// Rounded box, vertical edges rounded, from z = 0 to z = size[2], centred in X and Y.
module rounded_box(size, radius) {
    linear_extrude(height = size[2]) rounded_rect([size[0], size[1]], radius);
}

// Box from two corners.
module box_from(low, high) {
    translate(low) cube(high - low);
}

// Extrude a 2D profile drawn in the (Y, Z) plane along X, centred on x = 0.
module extrude_along_x(length) {
    rotate([90, 0, 90]) linear_extrude(height = length, center = true) children();
}

// Extrude a 2D profile drawn in the (X, Z) plane along Y, from y = 0 to y = length.
module extrude_along_y(length) {
    rotate([90, 0, 0]) translate([0, 0, -length]) linear_extrude(height = length) children();
}

// Circle with a 45 degree point on top: a hole whose axis lies flat prints without support.
module teardrop_2d(r) {
    circle(r = r);
    polygon([[-r * cos(45), r * sin(45)], [0, r * sqrt(2)], [r * cos(45), r * sin(45)]]);
}

// Teardrop cut flat at height top (top >= r): the hole stays small, its top is a short bridge.
module teardrop_flat_2d(r, top) {
    intersection() {
        teardrop_2d(r);
        translate([-r - 1, -r - 1]) square([2 * r + 2, r + 1 + top]);
    }
}

// Places children drawn in a roof slab frame into the plan frame.
// Slab frame: X along the ridge, +Y down the slope (from the ridge to the eave), +Z the
// outward normal of the roof, origin on the ridge line at the underside of the roof.
// towards_back = true for the slope that goes down towards +Y.
module roof_slope_frame(tilt, ridge_y, ridge_z, towards_back) {
    translate([0, ridge_y, ridge_z])
        if (towards_back) rotate([-tilt, 0, 0]) children();
        else mirror([0, 1, 0]) rotate([-tilt, 0, 0]) children();
}

// Inverse of roof_slope_frame: puts a roof half drawn in the plan frame flat on the bed.
module roof_slope_frame_inverse(tilt, ridge_y, ridge_z, towards_back) {
    if (towards_back) rotate([tilt, 0, 0]) translate([0, -ridge_y, -ridge_z]) children();
    else rotate([tilt, 0, 0]) mirror([0, 1, 0]) translate([0, -ridge_y, -ridge_z]) children();
}

// Drip groove under the edge of a roof slab, in its slab frame, parallel to X at slope distance y.
// The slab prints on its underside, so the groove is a short bridge.
module drip_groove_x(width, y, groove) {
    translate([-width / 2 - 1, y - groove[0] / 2, -1]) cube([width + 2, groove[0], groove[1] + 1]);
}

// Drip groove under a rake (side edge) of a roof slab, along Y, at x.
module drip_groove_y(x, from, to, groove) {
    translate([x - groove[0] / 2, from, -1]) cube([groove[0], to - from, groove[1] + 1]);
}

// One roof slab in its slab frame (see roof_slope_frame). The ridge end is cut by the
// vertical plane through the ridge line (it leans by the tilt in this frame), the other
// edges are square. The top edges get a 45 degree chamfer, except along the ridge.
module roof_slab(width, length, thickness, tilt, chamfer) {
    ridge_lean = thickness * tan(tilt);
    intersection() {
        extrude_along_x(width) polygon([
            [0, 0], [length, 0], [length, thickness], [-ridge_lean, thickness]
        ]);
        hull() {
            translate([-width / 2, -ridge_lean - 1, 0])
                cube([width, length + ridge_lean + 1, thickness - chamfer]);
            translate([-width / 2 + chamfer, -ridge_lean - 1, 0])
                cube([width - 2 * chamfer, length + ridge_lean + 1 - chamfer, thickness]);
        }
    }
}

// Flat snap tongue, printed flat, bending out of the bed plane (along the layers).
// Lies along +X from x = 0 (its root) to x = length, width along Y centred, thickness t up
// from z = 0. The hook on its free end stands up by hook, with a 45 degree lead-in on the
// free side and a square catch face towards the root.
module snap_tongue(length, width, t, hook, hook_length) {
    translate([0, -width / 2, 0]) cube([length, width, t]);
    translate([length - hook_length, -width / 2, t - 0.01])
        rotate([90, 0, 0]) mirror([0, 0, 1])
            linear_extrude(height = width) polygon([
                [0, 0], [hook_length - hook, 0], [hook_length, 0], [hook_length - hook, hook + 0.01], [0, hook + 0.01]
            ]);
}

// The deflection a printed cantilever allows before it reaches the strain limit (Bayer):
// y = 0.67 * strain * L^2 / t for a straight beam.
function cantilever_deflection(length, t, strain) = 0.67 * strain * length * length / t;

// Face groove for an O-ring: a ring of the given inner and outer diameter, depth deep, from z = 0 down.
module o_ring_face_groove(inner_d, outer_d, depth) {
    translate([0, 0, -depth]) difference() {
        cylinder(d = outer_d, h = depth + 0.01);
        translate([0, 0, -1]) cylinder(d = inner_d, h = depth + 2);
    }
}

// O-ring, for the renders and the collision checks: inner diameter, cross-section, centred on z = 0.
module o_ring(inner_d, section) {
    rotate_extrude($fn = 48) translate([inner_d / 2 + section / 2, 0]) circle(d = section, $fn = 16);
}
