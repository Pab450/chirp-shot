// Base: the stone plinth under the house.
// The box stands on a pad in the middle (hidden by the house). Screws come from below:
// four long ones through the pad and the box posts into the lid, two short ones into the
// house. The solar panel cable runs in a groove on the pad, under the box, to the box floor.
// The two tabs of the seed tray slide into pockets under the front edge.
// Printed flat, as drawn. No support needed: the pockets underneath are small bridges.
include <params.scad>
use <helpers.scad>

base();

module base() {
    difference() {
        union() {
            base_plinth();
            box_pad();
        }
        box_screw_holes();
        house_screw_holes();
        house_drain_hole();
        cable_groove();
        tray_tab_pockets();
    }
}

module base_in_place() {
    base();
}

module base_plinth() {
    translate([base_centre[0], base_centre[1], 0]) hull() {
        linear_extrude(height = base_height - base_chamfer)
            rounded_rect(base_size, base_corner_radius);
        linear_extrude(height = base_height)
            rounded_rect(base_size - [2, 2] * base_chamfer, base_corner_radius - base_chamfer);
    }
}

module box_pad() {
    translate([0, 0, base_height - 0.01]) linear_extrude(height = box_pad_height + 0.01)
        rounded_rect(box_pad_size, box_corner_radius);
}

// The heads sit box_screw_seat under the top of the pad.
module box_screw_holes() {
    top = base_height + box_pad_height;
    for (centre = box_post_centres)
        translate([centre[0], centre[1], 0])
            counterbored_hole_from_below(top, top - box_screw_seat, m3_clearance_d, m3_head_d);
}

module house_screw_holes() {
    for (centre = house_screw_boss_centres)
        translate([centre[0], centre[1], 0])
            counterbored_hole_from_below(base_height, base_height - box_screw_seat, m3_clearance_d, m3_head_d);
}

module house_drain_hole() {
    translate([house_drain[0], house_drain[1], -1]) cylinder(d = house_drain_d, h = base_height + 2);
}

// From the cable hole in the box floor to the back edge of the pad.
module cable_groove() {
    top = base_height + box_pad_height;
    groove_back = box_pad_size[1] / 2 + 1;
    translate([cable_hole_x - cable_groove_width / 2, cable_hole_y - cable_groove_width / 2, top - cable_groove_depth])
        cube([cable_groove_width, groove_back - cable_hole_y + cable_groove_width / 2, cable_groove_depth + 1]);
}

module tray_tab_pockets() {
    pocket = tray_tab_size + [2, 1] * tray_tab_clearance;
    for (tab = tray_tab_positions) {
        translate([tab[0] - pocket[0] / 2, base_min[1] - 1, -1])
            cube([pocket[0], pocket[1] + 1, tray_floor + tray_tab_clearance + 1]);
        translate([tab[0], tab[1], 0]) cylinder(d = m3_pilot_d, h = tray_floor + 8);
    }
}
