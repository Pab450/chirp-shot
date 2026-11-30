// Electronics box: holds the battery, the ESP32-CAM, the charger, the booster and the PIR.
// It hides inside the house. Its camera boss goes through the front wall of the house and
// becomes the front window.
// Printed upright, open side up. No support needed: the boss has a 45 degree underside.
include <params.scad>
use <helpers.scad>

electronics_box();

module electronics_box() {
    difference() {
        union() {
            box_shell();
            box_posts();
            camera_boss_solid(0, 0);
            esp32cam_riser_block();
        }
        box_cavity();
        post_holes();
        camera_window();
        pir_hole();
        usb_hole();
        cable_hole();
    }
}

module electronics_box_in_place() {
    translate([0, 0, box_z]) electronics_box();
}

module box_shell() {
    linear_extrude(height = box_outer[2])
        rounded_rect([box_outer[0], box_outer[1]], box_corner_radius);
}

// Square posts on the left and right walls. One long M3 screw per post, driven from under
// the base, clamps base, box and lid together.
module box_posts() {
    for (centre = box_post_centres)
        translate([centre[0] - box_post_size / 2, centre[1] - box_post_size / 2, 0])
            cube([box_post_size, box_post_size, box_outer[2]]);
}

module post_holes() {
    for (centre = box_post_centres)
        translate([centre[0], centre[1], -1]) cylinder(d = m3_clearance_d, h = box_outer[2] + 2);
}

// The cavity leaves the riser under the ESP32-CAM in place.
module box_cavity() {
    difference() {
        translate(box_inner_min) cube([box_inner[0], box_inner[1], box_inner[2] + 1]);
        esp32cam_riser_block();
    }
}

module esp32cam_riser_block() {
    translate([esp32cam_riser[0], esp32cam_riser[1], esp32cam_riser[2]])
        cube([esp32cam_riser[3], esp32cam_riser[4], esp32cam_riser[5]]);
}

// Boss around the camera window, in box-local coordinates. Seen from the front it is a
// rounded square; its underside is a 45 degree slope so it prints without support.
// grow: extra size on every side (the house uses it for its clearance hole).
// extra_front: makes it longer towards the front (the house uses it to cut through its trim).
module camera_boss_solid(grow, extra_front) {
    front = -box_outer[1] / 2;
    width = window_boss_width + 2 * grow;
    height = window_boss_top - window_boss_bottom + 2 * grow;
    centre_z = (window_boss_top + window_boss_bottom) / 2;
    module plate(y, drop) {
        translate([camera_x, y, centre_z - drop / 2]) rotate([90, 0, 0])
            linear_extrude(height = 0.01, center = true)
                rounded_rect([width, height + drop], window_boss_radius + grow);
    }
    hull() {
        plate(front + 0.01, window_boss_depth);                 // fuses with the front wall
        plate(front - window_boss_depth - extra_front, 0);      // face of the boss
    }
}

// Recess for the plexiglass pane (glued in from outside with silicone) and the square
// opening the camera looks through.
module camera_window() {
    boss_face = -box_outer[1] / 2 - window_boss_depth;
    translate([camera_x, 0, camera_z_local]) {
        translate([-window_pocket / 2, boss_face - 1, -window_pocket_height / 2])
            cube([window_pocket, window_recess_depth + 1, window_pocket_height]);
        translate([-window_opening / 2, boss_face - 1, -window_opening / 2])
            cube([window_opening, window_boss_depth + box_wall + 2, window_opening]);
    }
}

module pir_hole() {
    translate([pir_x, -box_outer[1] / 2 + box_wall + 1, pir_z_local])
        rotate([90, 0, 0]) cylinder(d = pir_hole_d, h = box_wall + 2);
}

module usb_hole() {
    translate([box_outer[0] / 2 - box_wall - 1, usb_hole_y, usb_hole_z])
        rotate([90, 0, 90]) linear_extrude(height = box_wall + 2)
            rounded_rect(usb_hole_size, usb_hole_radius);
}

module cable_hole() {
    translate([cable_hole_x, cable_hole_y, -1]) cylinder(d = cable_hole_d, h = box_floor + 2);
}

// Plexiglass pane in its recess (not printed: cut it from 2 mm plexiglass).
module window_pane_in_place() {
    boss_face = -box_outer[1] / 2 - window_boss_depth;
    translate([camera_x - window_pane_size[0] / 2, boss_face, box_z + camera_z_local - window_pane_size[1] / 2])
        cube([window_pane_size[0], window_pane_size[2], window_pane_size[1]]);
}

// The electronics as plain blocks, to check the layout in the assembly.
module components_in_place() {
    translate([0, 0, box_z]) for (component = components)
        translate(component[1]) cube(component[2]);
}
