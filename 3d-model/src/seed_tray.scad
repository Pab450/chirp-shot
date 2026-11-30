// Seed tray: wraps the front and the front corners of the house, with a lip all around.
// The base of the house sits in the notch at the back; two tabs slide under the front of
// the base and one screw each holds them. Drain holes, two fixing points (screw or zip
// ties), and two posts in the front corners that carry the perch.
// Printed flat. No support needed: the countersinks underneath are 45 degree cones.
include <params.scad>
use <helpers.scad>

seed_tray();

module seed_tray() {
    difference() {
        union() {
            tray_floor_plate();
            tray_rim();
            perch_posts();
        }
        drain_holes();
        deck_grooves();
        fixing_points_cut();
        perch_pilot_holes();
        tab_screw_holes();
    }
}

module seed_tray_in_place() {
    seed_tray();
}

module tray_outline_2d() {
    translate(tray_centre) rounded_rect([tray_width, tray_length], tray_corner_radius);
}

// Where the base goes: the base outline plus clearance, open towards the back.
module tray_notch_2d() {
    offset(delta = tray_notch_clearance) translate(base_centre) rounded_rect(base_size, base_corner_radius);
    translate([tray_notch_min[0], base_centre[1]]) square([tray_notch_max[0] - tray_notch_min[0], tray_length]);
}

module tray_floor_plate() {
    linear_extrude(height = tray_floor) difference() {
        tray_outline_2d();
        tray_notch_2d();
    }
    for (tab = tray_tab_positions)
        translate([tab[0] - tray_tab_size[0] / 2, tray_notch_min[1] - 1, 0])
            cube([tray_tab_size[0], base_min[1] + tray_tab_size[1] - tray_notch_min[1] + 1, tray_floor]);
}

// Lip all around, with a 45 degree chamfer on both top edges.
module tray_rim() {
    chamfer = tray_rim_chamfer;
    difference() {
        hull() {
            linear_extrude(height = tray_rim_top_z - chamfer) tray_outline_2d();
            linear_extrude(height = tray_rim_top_z) offset(delta = -chamfer) tray_outline_2d();
        }
        translate([0, 0, -1]) linear_extrude(height = tray_rim_top_z + 2) tray_notch_2d();
        hull() {
            translate([0, 0, -1]) linear_extrude(height = tray_rim_top_z - chamfer + 1)
                offset(delta = -tray_rim_wall) tray_outline_2d();
            translate([0, 0, tray_rim_top_z + 0.01])
                linear_extrude(height = 0.01) offset(delta = -tray_rim_wall + chamfer) tray_outline_2d();
        }
    }
}

module perch_posts() {
    for (side = [-1, 1])
        translate([side * perch_post_centre[0], perch_post_centre[1], 0])
            linear_extrude(height = perch_bottom_z) rounded_rect(perch_post_size, 2);
}

module perch_pilot_holes() {
    for (position = perch_screw_positions)
        translate([position[0], position[1], perch_bottom_z - 12])
            cylinder(d = m3_pilot_d, h = 13);
}

module drain_holes() {
    for (position = drain_hole_positions)
        translate([position[0], position[1], -1]) cylinder(d = drain_hole_d, h = tray_floor + 2);
}

// Gaps between deck planks, along Y, over the drain hole columns: water runs to the holes.
module deck_grooves() {
    for (x = drain_columns_x)
        translate([x - deck_groove_width / 2, seed_min[1], tray_floor - deck_groove_depth])
            cube([deck_groove_width, seed_max[1] - seed_min[1], deck_groove_depth + 1]);
}

// Each fixing point: one screw hole between two zip-tie slots.
module fixing_points_cut() {
    for (point = fixing_points) translate([point[0], point[1], -1]) {
        cylinder(d = fixing_hole_d, h = tray_floor + 2);
        for (side = [-1, 1])
            translate([0, side * zip_slot_offset, 0]) linear_extrude(height = tray_floor + 2)
                rounded_rect(zip_slot_size, zip_slot_size[1] / 2);
    }
}

// The tab screws go up from under the tray into the base. Countersunk, flush underneath.
module tab_screw_holes() {
    for (tab = tray_tab_positions)
        translate([tab[0], tab[1], 0]) rotate([180, 0, 0])
            m3_countersunk_hole(tray_floor + 1, m3_clearance_d, m3_countersink_d);
}
