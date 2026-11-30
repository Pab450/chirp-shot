// Joint profiles shared by two parts, so both sides always match.
include <params.scad>
use <helpers.scad>

// Tray tongue section in the (X, Z) plane, centred on x = 0, from z = 0 to the tray floor:
// narrow at the bottom, 45 degree flanks. grow: clearance all around (the groove in the base).
module tray_tongue_2d(grow) {
    h = tray_floor + grow;
    top = tray_tab[0] / 2 + grow;
    bottom = top - tray_floor;
    polygon([[-bottom, -1], [bottom, -1], [bottom, 0], [top, h], [-top, h]]);
}

// Base tenon section in the (X, Z) plane, centred on x = 0, from z = 0 up: narrow at the foot,
// 45 degree flanks, wide at the top. grow: clearance all around (the groove in the house rail).
module tenon_2d(grow) {
    bottom = dovetail_neck / 2 + grow;
    top = bottom + dovetail;
    polygon([[-bottom, -1], [bottom, -1], [bottom, 0], [top, dovetail + grow], [-top, dovetail + grow]]);
}

// Perch bar section in the (Y, Z) plane, centred on the bar axis: round on top, 45 degree
// flanks underneath, flat at the bottom of the circle. Prints flat, birds grip a round bar.
module perch_section_2d() {
    r = perch_d / 2;
    intersection() {
        rotate(180) teardrop_2d(r);
        translate([-r - 1, -r]) square([2 * r + 2, 2 * r + 1]);
    }
}

// Socket for a pin of the camera support, cut into a post. Local frame: origin on the post
// face at the pin axis, +x into the post, z up. A vertical groove leads the pin down from the
// top; around the hole, one dimple per tilt step catches the bump of the arm.
module pin_socket_cut() {
    rotate([0, 90, 0]) rotate([0, 0, -90]) linear_extrude(height = pin_length + fit_slide) teardrop_2d(pin_d / 2 + fit_slide);
    translate([-0.01, -pin_d / 2 - fit_slide, 0]) cube([pin_lead_in + 0.01, pin_d + 2 * fit_slide, 40]);
    for (t = camera_tilts) {
        p = cradle_to_box(cradle_v_pivot - detent_radius, cradle_w_pivot, t) - [camera_y, cam_z];
        translate([0, p[0], p[1]]) sphere(r = detent_bump + fit_snug, $fn = 16);
    }
}

// Card guide for a module board: x_edge is the end edge of the board, dir = +1 when the board
// lies on the +X side. Section in the box frame (y and the board plane from params.scad).
module card_guide(x_edge, dir, front_rib = true, top = 0) {
    slot_front = module_pcb_front_face_y - fit_slide / 2;
    slot_back = module_pcb_back_y + fit_slide / 2;
    post_front = front_rib ? slot_front - guide_rib : slot_back;
    x_a = x_edge - dir * (fit_slide + guide_rib);
    x_b = x_edge + dir * guide_lip;
    guide_top = top > 0 ? top : module_bottom_z + max(tp4056_pcb[1], mt3608_pcb[1]) + 4;
    bottom = module_bottom_z - 3;
    difference() {
        hull() {
            translate([min(x_a, x_b), post_front, bottom]) cube([abs(x_b - x_a), box_back_y - post_front + 0.01, guide_top - bottom]);
            translate([min(x_a, x_b), box_back_y - 0.01, bottom - (box_back_y - post_front)]) cube([abs(x_b - x_a), 0.02, 0.01]);
        }
        translate([min(x_edge - dir * fit_slide, x_b + dir * 1), slot_front, module_bottom_z])
            cube([abs(x_b + dir * 1 - (x_edge - dir * fit_slide)), slot_back - slot_front, guide_top]);
    }
}
