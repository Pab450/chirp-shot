// Base: the stone plinth under the house.
//
// - The electronics box stands on a raised seat in the middle, inside the house.
// - Under the box, a pocket takes the cable gland and the drip loop of the solar cable; a
//   drain at its lowest point lets water out. The cable leaves the pocket at the back.
// - Three dovetail tenons on each side: the house drops on in front of its place, slides back,
//   and its rails lock under the tenons. It cannot lift off.
// - The seed tray slides its two dovetail tongues into the underside of the front, and its two
//   side arms click into notches on the sides.
// - Two ears at the back take 2 screws or 2 zip ties.
//
// Printed bottom down. No support: the dovetail tenons and grooves lean at 45 degrees.
include <params.scad>
use <helpers.scad>
use <joints.scad>

base();

module base() {
    base_shape();
}

module base_in_place() {
    base_shape();
}

base_corner_r = 4;
// The pad under the box is narrower than the box: the house rails pass beside it.
pad_x = box_out_x - 2;
pad_y = [house_in_front_y + fit_slide, box_out_back_y + fit_slide + box_seat_wall];
seat_centre = [0, (box_out_front_y + box_out_back_y) / 2];
pocket_inset = 6;

module base_shape() {
    difference() {
        union() {
            plinth();
            box_seat();
            house_tenons();
            fixing_ears();
        }
        cable_pocket();
        tray_grooves();
        tray_notches();
        house_drains();
    }
}

module base_outline_2d() {
    translate((base_min + base_max) / 2) rounded_rect(base_size, base_corner_r);
}

// Plinth with a 45 degree chamfer on its top edge: rain runs off.
module plinth() {
    hull() {
        linear_extrude(height = plinth_height - base_chamfer) base_outline_2d();
        linear_extrude(height = plinth_height) offset(delta = -base_chamfer) base_outline_2d();
    }
}

// Raised pad under the box. Four corner stops and a back wall keep the box in place.
module box_seat() {
    translate([-pad_x, pad_y[0], 0]) cube([2 * pad_x, pad_y[1] - pad_y[0], box_bottom_z]);
    // Back wall of the seat.
    translate([-pad_x, box_out_back_y + fit_slide, 0]) cube([2 * pad_x, box_seat_wall, box_bottom_z + box_seat_height]);
    // Corner stops at the sides, front and back.
    for (sx = [-1, 1], y = [box_out_front_y + 2, box_out_back_y - 10]) {
        translate([sx > 0 ? box_out_x + fit_slide : -box_out_x - fit_slide - box_seat_wall, y, 0])
            cube([box_seat_wall, 8, box_bottom_z + box_seat_height]);
        // Bridge from the pad to the stop, under the box.
        translate([sx > 0 ? pad_x - 0.01 : -box_out_x - fit_slide - box_seat_wall, y, 0])
            cube([box_out_x + fit_slide + box_seat_wall - pad_x + 0.01, 8, box_bottom_z]);
    }
}

// Pocket under the box: the gland hangs in it, the cable makes its drip loop in it.
module cable_pocket() {
    translate([seat_centre[0], seat_centre[1], box_floor])
        rounded_box([2 * pad_x - 2 * pocket_inset, box_out_back_y - box_out_front_y - 2 * pocket_inset, box_bottom_z], 3);
    // Exit at the back, towards the cable room behind the box.
    translate([gland_xy[0] - 4, seat_centre[1], box_floor]) cube([8, 60, box_bottom_z + 10]);
    // Drain at the lowest point, under the drip loop.
    translate([gland_xy[0], gland_xy[1] + 14, -1]) cylinder(d = base_drain_d, h = box_floor + 2);
}

// Water that gets into the house runs out here, behind the seat.
module house_drains() {
    for (sx = [-1, 1]) translate([sx * (box_out_x - 6), box_out_back_y + fit_slide + box_seat_wall + 3, -1])
        cylinder(d = base_drain_d, h = plinth_height + 2);
}

// ------------------------------------------------------------------- house tenons

module house_tenons() {
    for (side = [-1, 1], i = [0 : dovetail_segments - 1]) {
        seg = tenon_segment(i);
        translate([side * tenon_x(), seg[0], base_top_z - 0.01]) extrude_along_y(seg[1] - seg[0]) tenon_2d(0);
    }
}

// ------------------------------------------------------------------ seed tray

// Dovetail grooves under the front, open at the front face, for the two tongues of the tray.
// Narrow at the bottom, wide at the top: the tongues cannot drop out.
module tray_grooves() {
    for (side = [-1, 1]) translate([side * tray_tab_x, base_min[1] - 1, 0])
        extrude_along_y(tray_tab[1] + fit_slide + 1) tray_tongue_2d(fit_slide);
}

// Notches on both sides: the hooks at the end of the tray arms click in here.
module tray_notches() {
    for (side = [-1, 1]) translate([side * (base_max[0] - tray_arm_hook - fit_slide), base_min[1] + tray_arm[1] - 3 - fit_slide, -1])
        translate([side > 0 ? 0 : -(tray_arm_hook + fit_slide), 0, 0])
            cube([tray_arm_hook + fit_slide + 1, 3 + 2 * fit_slide, plinth_height - 3]);
}

// -------------------------------------------------------------------- fixings

// Two ears behind the base: a screw hole between two zip-tie slots.
module fixing_ears() {
    for (side = [-1, 1]) {
        centre = [side * (base_max[0] - fixing_ear[0] / 2 - 6), base_max[1] + fixing_ear[1] / 2 - 1];
        difference() {
            translate([centre[0], centre[1] - 2, 0]) rounded_box([fixing_ear[0], fixing_ear[1] + 4, fixing_ear[2]], 4);
            translate([centre[0], centre[1], -1]) {
                cylinder(d = fixing_hole_d, h = fixing_ear[2] + 2);
                for (dx = [-1, 1]) translate([dx * 5.5, 0, 0]) linear_extrude(height = fixing_ear[2] + 2) rounded_rect([zip_slot[1], zip_slot[0]], zip_slot[1] / 2);
            }
        }
    }
}
