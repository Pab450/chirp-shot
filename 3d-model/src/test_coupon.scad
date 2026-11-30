// Test coupon: print it first, with the same printer, filament and settings as the feeder.
// It checks the clips and the clearances of params.scad in 30 minutes, before 20 hours of print.
//
// Three pieces on one plate:
//   A. a block with:
//      - a camera support post: the pin of piece C must snap into its hole and click at each step;
//      - a dovetail tenon of the base: the rail of piece B slides onto it, then cannot lift off;
//      - a card guide: your TP4056 or MT3608 board must slide in without force and not rattle;
//      - the AM312 hole: the dome of your sensor must go through;
//      - a screw boss: an M3 x 12 thread-forming screw must go in tight;
//      - a gasket groove: your 2 mm cord must stay in without glue, standing a little proud.
//   B. a house rail, with the groove and the drop-in opening.
//   C. a camera support arm, with its pin and its click bump.
// Too tight or too loose? Change fit_slide, fit_snug or pin_snap in params.scad and print it again.
//
// Printed as laid out. No support.
include <params.scad>
use <helpers.scad>
use <joints.scad>
use <camera_cradle.scad>

test_coupon();

block = [64, 30, 3];

module test_coupon() {
    piece_a();
    translate([0, block[1] + 6, 0]) piece_b();
    translate([40, block[1] + 6, 0]) piece_c();
}

module piece_a() {
    difference() {
        union() {
            cube(block);
            // Camera post, as in the box: pin axis 12 mm above the plate.
            translate([4, 8, 0]) cube([post_width, camera_y + pin_d / 2 + 2.6, block[2] + 12 + pin_d / 2 + 8]);
            // Dovetail tenon.
            translate([20, 4, block[2] - 0.01]) extrude_along_y(dovetail_segment) tenon_2d(0);
            // Card guide post, 10 mm tall, slot for the board edge.
            translate([30, 4, 0]) cube([guide_rib * 2 + max(tp4056_pcb[2], mt3608_pcb[2]) + fit_slide, guide_lip + fit_slide + 2, block[2] + 10]);
            // Screw boss.
            translate([54, 22, 0]) cylinder(d = lid_screw_boss_d, h = block[2] + screw_bite);
        }
        translate([4, 8 + camera_y, block[2] + 12]) pin_socket_cut();
        translate([30 + guide_rib, 4 + 2, block[2]]) cube([max(tp4056_pcb[2], mt3608_pcb[2]) + fit_slide, guide_lip + fit_slide + 1, 20]);
        // AM312 dome hole.
        translate([46, 12, -1]) cylinder(d = am312_dome_d + 2 * fit_slide, h = block[2] + 2);
        translate([54, 22, 1]) cylinder(d = screw_pilot_d, h = block[2] + screw_bite);
        // Gasket groove.
        translate([20, 20, block[2] - gasket_groove[1]]) cube([22, gasket_groove[0], gasket_groove[1] + 1]);
    }
}

// House rail: the tenon goes in through the opening, then slides along the groove.
module piece_b() {
    length = dovetail_segment + house_slide + 8;
    difference() {
        cube([house_rail_width + 6, length, house_rail_height]);
        translate([(house_rail_width + 6) / 2, 4 - fit_slide, 0]) extrude_along_y(dovetail_segment + house_slide + 2 * fit_slide) tenon_2d(fit_slide);
        translate([(house_rail_width + 6) / 2, 4 + house_slide - fit_slide, 0]) extrude_along_y(dovetail_segment + 2 * fit_slide)
            translate([-(dovetail_neck / 2 + dovetail + fit_slide), -1]) square([2 * (dovetail_neck / 2 + dovetail + fit_slide), dovetail + fit_slide + 1]);
    }
}

// One arm of the camera support, standing on a foot: the same arm as camera_cradle.scad.
module piece_c() {
    translate([0, 0, -cradle_w_back]) intersection() {
        arm();
        translate([cradle_u_out - 1, -50, cradle_w_back]) cube([20, 100, 50]);
    }
    translate([cradle_u_out - 1.5, cradle_v_pivot - detent_radius - 2, 0]) cube([2.2, cradle_arm[1], 6]);
}
