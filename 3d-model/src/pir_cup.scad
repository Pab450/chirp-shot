// PIR cup: holds the AM312 motion sensor behind its hole in the front wall of the box.
//
// The sensor board slides into the cup from the side, dome through the front hole, pins
// through the back slot. The cup slides down between two guides on the wall. Their lips lean,
// so the cup presses the O-ring around the dome harder as it goes down. A finger of the lid
// holds it at the bottom.
//
// Printed front face down. No support: the back of the pocket is a 10 mm bridge.
include <params.scad>
use <helpers.scad>

pir_cup();

// Print orientation: the front face (y = 0 in place) on the bed.
module pir_cup() {
    rotate([90, 0, 0]) cup_shape();
}

module pir_cup_in_place() {
    translate([pir_x, pir_boss_t, box_z + pir_z]) cup_shape();
}

// Cup frame: centred on the dome axis, y = 0 on the wall, the cup goes to +y.
module cup_shape() {
    size = pir_cup_size;
    depth = pir_cup_wall + am312_pcb[2] + 2 * fit_snug + pir_cup_wall;
    pocket = [am312_pcb[0] + 2 * fit_snug, am312_pcb[2] + 2 * fit_snug, am312_pcb[1] + 2 * fit_snug];
    difference() {
        translate([-size[0] / 2, 0, -size[1] / 2]) cube([size[0], depth, size[1]]);
        // Pocket for the board, open on the +X side.
        translate([-pocket[0] / 2, pir_cup_wall, -pocket[2] / 2]) cube([size[0], pocket[1], pocket[2]]);
        // Dome hole.
        translate([0, -1, 0]) rotate([-90, 0, 0]) cylinder(d = am312_dome_d + 2 * fit_snug, h = pir_cup_wall + 2);
        // Slot for the pins, open on the +X side.
        translate([-3, pir_cup_wall + pocket[1] - 0.01, -1.5]) cube([size[0], pir_cup_wall + 1, 3]);
    }
}
