// Small geometry helpers shared by the parts. They take every dimension as an argument,
// so they never depend on params.scad.

// 2D rectangle centred on the origin, with rounded corners.
module rounded_rect(size, radius) {
    r = min(radius, size[0] / 2 - 0.01, size[1] / 2 - 0.01);
    offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r], center = true);
}

// Extrude a 2D profile drawn in the (Y, Z) plane along X, centred on x = 0.
module extrude_along_x(length) {
    rotate([90, 0, 90]) linear_extrude(height = length, center = true) children();
}

// Extrude a 2D profile drawn in the (X, Z) plane along Y, from y = 0 to y = length.
module extrude_along_y(length) {
    rotate([90, 0, 0]) translate([0, 0, -length]) linear_extrude(height = length) children();
}

// Countersunk clearance hole for an M3 screw. The head sits at z = 0, the shank goes down.
module m3_countersunk_hole(depth, clearance_d, head_d) {
    translate([0, 0, -depth]) cylinder(d = clearance_d, h = depth + 0.01);
    translate([0, 0, -(head_d - clearance_d) / 2])
        cylinder(d1 = clearance_d, d2 = head_d, h = (head_d - clearance_d) / 2 + 0.01);
}

// Counterbored hole from below: the screw head sits in a pocket open at z = 0, the shank
// goes up through the material to z = total_height.
module counterbored_hole_from_below(total_height, head_pocket_height, clearance_d, head_d) {
    translate([0, 0, -1]) cylinder(d = head_d, h = head_pocket_height + 1);
    translate([0, 0, -1]) cylinder(d = clearance_d, h = total_height + 2);
}

// Circle with a 45 degree point on top: a hole or a bar that prints without support
// when its axis lies flat. Point it down (rotate 180) for a bar resting on the bed.
module teardrop_2d(r) {
    circle(r = r);
    polygon([[-r * cos(45), r * sin(45)], [0, r * sqrt(2)], [r * cos(45), r * sin(45)]]);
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

// Drip groove under the eave of a roof slab, in its slab frame. The slab prints on its underside,
// so the groove is a short bridge.
// groove = [width, depth], from_eave = distance from the eave edge.
module eave_drip_groove(width, length, groove, from_eave) {
    translate([-width / 2 - 1, length - from_eave - groove[0], -1])
        cube([width + 2, groove[0], groove[1] + 1]);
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
