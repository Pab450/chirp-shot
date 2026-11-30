// The bought parts, in their assembled position, for the renders and the collision checks.
// Simple shapes at the sizes of params.scad: they are envelopes, not detailed models.
// Do not print this file.
include <params.scad>
use <helpers.scad>

components_in_place();

// Every bought part. tilt: the camera support angle.
module components_in_place(tilt = camera_tilt) {
    esp32cam_in_place(tilt);
    am312_in_place();
    battery_in_place();
    tp4056_in_place();
    mt3608_in_place();
    wagos_in_place();
    silica_in_place();
    gland_in_place();
    o_rings_in_place();
    window_disc_in_place();
    solar_panel_in_place();
}

// Box frame (z = 0 on the box floor) to the global frame.
module in_box() {
    translate([0, 0, box_z]) children();
}

// Camera support frame to the box frame: u along X, v up the board, w towards the lens.
// The pivot is the front of the lens.
module cradle_frame(tilt) {
    translate([0, camera_y, cam_z]) rotate([-tilt, 0, 0]) rotate([90, 0, 0])
        translate([0, -cradle_v_pivot, -cradle_w_pivot]) children();
}

// ESP32-CAM in the support frame: the back face of the board at w = 0, the microSD end at v = 0.
module esp32cam_board() {
    pcb = esp32cam_pcb;
    color("#1f6f3f") translate([-pcb[0] / 2, 0, 0]) cube(pcb);
    // ESP32-S module shield on the front, antenna end up.
    color("#c0c0c0") translate([-9, pcb[1] - 27, pcb[2]]) cube([18, 25.5, 3.2]);
    // Camera module and lens.
    color("#222222") translate([-esp32cam_camera_body / 2, esp32cam_lens_from_bottom - esp32cam_camera_body / 2, pcb[2]])
        cube([esp32cam_camera_body, esp32cam_camera_body, esp32cam_lens_top - 3]);
    color("#111111") translate([0, esp32cam_lens_from_bottom, pcb[2]]) cylinder(d = 7, h = esp32cam_lens_top);
    // Header pins and the room for the soldered wires, on the back.
    for (side = [-1, 1])
        color("#333333") translate([side * 11.43 - 1.27, 4.6 - 1.27, -esp32cam_back_room]) cube([2.54, 17.78 + 2.54, esp32cam_back_room]);
}

module esp32cam_in_place(tilt = camera_tilt) {
    in_box() cradle_frame(tilt) esp32cam_board();
}

// AM312: dome through the front wall, board behind it, pins to the back.
module am312_in_place() {
    pcb = am312_pcb;
    board_front_y = pir_board_front_y();
    in_box() translate([pir_x, 0, pir_z]) {
        color("#2a7a3a") translate([-pcb[0] / 2, board_front_y, -pcb[1] / 2]) cube([pcb[0], pcb[2], pcb[1]]);
        color("#f2f2ee") translate([0, board_front_y, 0]) rotate([90, 0, 0]) {
            cylinder(d = am312_dome_d, h = am312_dome_height - am312_dome_d / 2);
            translate([0, 0, am312_dome_height - am312_dome_d / 2]) sphere(d = am312_dome_d);
        }
        color("#999999") translate([-2, board_front_y + pcb[2], -1]) cube([4, am312_pins_length, 2]);
    }
}

// The front face of the AM312 board, behind the front wall of the cup.
function pir_board_front_y() = pir_boss_t + pir_cup_wall;

module battery_in_place() {
    s = battery_holder_size;
    in_box() {
        color("#202020") translate([-s[0] / 2, battery_y, battery_z]) difference() {
            cube(s);
            translate([3, 2, s[2] - 6]) cube([s[0] - 6, s[1] - 4, 7]);
        }
        color("#3c6fd0") translate([-32.5, battery_y + s[1] / 2, battery_z + s[2] - 9.2]) rotate([0, 90, 0]) cylinder(d = 18.4, h = 65);
    }
}

module module_board(pcb, height, x_range) {
    translate([x_range[0], module_pcb_front_face_y, module_bottom_z]) {
        color("#1d4fa0") cube([pcb[0], pcb[2], pcb[1]]);
        color("#888888") translate([2, -height + pcb[2], 2]) cube([pcb[0] - 4, height - pcb[2], pcb[1] - 4]);
    }
}

module tp4056_in_place() {
    in_box() {
        module_board(tp4056_pcb, 2.5, tp4056_x);
        // USB-C receptacle, at the +X end, pointing through the right wall.
        color("#cccccc") translate([box_x - 7.35 + tp4056_usb_overhang, usb_y - tp4056_usb_size[1] / 2, usb_z - tp4056_usb_size[0] / 2])
            cube([7.35, tp4056_usb_size[1], tp4056_usb_size[0]]);
    }
}

module mt3608_in_place() {
    in_box() {
        module_board(mt3608_pcb, 4, mt3608_x);
        color("#2255cc") translate([mt3608_x[0] + 4, module_pcb_front_face_y - mt3608_height + mt3608_pcb[2] + 0.01, module_bottom_z + 6])
            cube([9.5, mt3608_height - mt3608_pcb[2], 4.5]);
    }
}

module wagos_in_place() {
    in_box() for (i = [0, 1])
        color(i == 0 ? "#f0f0f0" : "#e8e8e8") translate(wago_pos + [0, 0, box_floor * 0 + i * (wago_size[2] + 0.05)] + [fit_snug, fit_snug, 0.01])
            cube([wago_size[1], wago_size[0], wago_size[2]]);
}

// Silica gel sachet, flat in its two rails under the lid.
module silica_in_place() {
    in_box() color("#ffffff") translate([silica_x[0] + 1, battery_y + 1 + fit_loose, box_top_z - silica_sachet_size[2] - 0.4])
        cube([silica_x[1] - silica_x[0] - 2, silica_sachet_size[0], silica_sachet_size[2]]);
}

// PG7 cable gland: nut inside, body and dome cap under the floor.
module gland_in_place() {
    in_box() translate([gland_xy[0], gland_xy[1], 0]) {
        color("#333333") cylinder(d = gland_nut[0], h = gland_nut[1], $fn = 6);
        color("#333333") translate([0, 0, -box_floor - gland_outside[1]]) cylinder(d = gland_outside[0], h = gland_outside[1]);
    }
}

module o_rings_in_place() {
    squeezed = 0.75;
    color("#111111") {
        // Window O-ring, in the face groove of the window boss, under the disc.
        translate([0, window_boss_front_y() + o_ring_window[1] * squeezed / 2, box_z + cam_z]) rotate([90, 0, 0])
            scale([1, 1, squeezed]) o_ring(o_ring_window[0], o_ring_window[1]);
        // PIR O-ring, in the counterbore behind the dome.
        translate([pir_x, pir_boss_t - o_ring_pir[1] * squeezed / 2, box_z + pir_z]) rotate([90, 0, 0])
            scale([1, 1, squeezed]) o_ring(o_ring_pir[0], o_ring_pir[1]);
        // USB plug O-ring, in the face groove of the plug, on the face of the boss.
        translate([usb_boss_face_x + o_ring_usb[1] * squeezed / 2, usb_y, box_z + usb_z]) rotate([0, 90, 0])
            scale([1, 1, squeezed]) o_ring(o_ring_usb[0], o_ring_usb[1]);
    }
}

// Window disc, cut from a plastic bottle, on the face of the window boss.
module window_disc_in_place() {
    color([0.75, 0.88, 0.95, 0.5]) translate([0, window_boss_front_y(), box_z + cam_z]) rotate([90, 0, 0])
        cylinder(d = window_disc_d, h = window_disc_t);
}

function window_boss_front_y() = house_out_front_y - window_boss_proud;

// Solar panel, in its roof pocket.
module solar_panel_in_place() {
    color("#14213d") roof_slope_frame(roof_tilt, ridge_y, ridge_z, true)
        translate([-solar_panel_size[0] / 2, panel_start + panel_clear, roof_thickness])
            cube(solar_panel_size);
}
