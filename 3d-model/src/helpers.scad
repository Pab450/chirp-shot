// Small geometry helpers shared by the parts.

// 2D rectangle centred on the origin, with rounded corners.
module rounded_rect(size, radius) {
    r = min(radius, size[0] / 2 - 0.01, size[1] / 2 - 0.01);
    offset(r = r) square([size[0] - 2 * r, size[1] - 2 * r], center = true);
}

// Extrude a 2D profile drawn in the (Y, Z) plane along X, centred on x = 0.
module extrude_along_x(length) {
    rotate([90, 0, 90]) linear_extrude(height = length, center = true) children();
}

// Countersunk clearance hole for an M3 screw. The head sits at z = 0, the shank goes down.
module m3_countersunk_hole(depth, clearance_d, head_d) {
    translate([0, 0, -depth]) cylinder(d = clearance_d, h = depth + 0.01);
    translate([0, 0, -(head_d - clearance_d) / 2])
        cylinder(d1 = clearance_d, d2 = head_d, h = (head_d - clearance_d) / 2 + 0.01);
}
