// Seed tray: the base of the feeder.
// The back is a flat deck that carries the electronics box. The front is the seed area,
// closed by rims, with drain holes, two fixing points and two blocks that carry the perch.
// Printed flat. No support needed: the countersinks under the deck are 45 degree cones.
include <params.scad>
use <helpers.scad>

seed_tray();

module seed_tray() {
    difference() {
        union() {
            tray_floor_plate();
            seed_rims();
            perch_bosses();
        }
        drain_holes();
        fixing_points_cut();
        box_screw_holes();
        deck_cable_hole();
        perch_pilot_holes();
    }
}

module tray_floor_plate() {
    translate([0, (tray_rear_y + tray_front_y) / 2, 0])
        linear_extrude(height = tray_floor) rounded_rect([tray_width, tray_length], tray_corner_radius);
}

// Rims around the seed area. The rear rim is the divider that keeps seeds away from the box.
module seed_rims() {
    seed_size = tray_seed_max - tray_seed_min;
    linear_extrude(height = tray_rim_top_z) difference() {
        translate((tray_seed_min + tray_seed_max) / 2) rounded_rect(seed_size, tray_corner_radius);
        translate((tray_seed_min + tray_seed_max) / 2)
            rounded_rect(seed_size - [2, 2] * tray_rim_wall, tray_corner_radius - tray_rim_wall);
    }
}

module perch_bosses() {
    for (side = [-1, 1])
        translate([side * perch_boss_centre[0], perch_boss_centre[1], 0])
            linear_extrude(height = tray_rim_top_z) square(perch_boss_size, center = true);
}

module perch_pilot_holes() {
    for (position = perch_screw_positions)
        translate([position[0], position[1], tray_floor])
            cylinder(d = m3_pilot_d, h = tray_rim_top_z);
}

module drain_holes() {
    for (position = drain_hole_positions)
        translate([position[0], position[1], -1]) cylinder(d = drain_hole_d, h = tray_floor + 2);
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

// The long lid screws go up from under the deck, through the box posts, into the lid.
module box_screw_holes() {
    for (centre = box_post_centres)
        translate([centre[0], centre[1], 0]) rotate([180, 0, 0])
            m3_countersunk_hole(tray_floor + 1, m3_clearance_d, m3_countersink_d);
}

module deck_cable_hole() {
    translate([cable_hole_x, cable_hole_y, -1]) cylinder(d = deck_cable_hole_d, h = tray_floor + 2);
}
