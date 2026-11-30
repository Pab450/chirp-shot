// Lid of the electronics box.
//
// A 2 mm cord in the groove underneath seals it on the land of the box; the lid sits flat on
// the land, so the cord always gets the same squeeze (25 %). Four M3 x 12 screws hold it.
// Fingers under the lid hold the battery holder, the two modules and the PIR cup down.
// Two rails under the lid take the silica gel sachet: lift the lid, slide the old one out,
// slide a new one in.
//
// Printed upside down, top on the bed. No support.
include <params.scad>
use <helpers.scad>

box_lid();

module box_lid() {
    translate([0, 0, lid_plate + gasket_groove[1]]) mirror([0, 0, 1]) lid_shape();
}

module box_lid_in_place() {
    translate([0, 0, box_z + box_top_z]) lid_shape();
}

// In the lid frame: z = 0 on the land of the box, the lid goes up from there, the fingers down.
module lid_shape() {
    t = lid_plate + gasket_groove[1];
    difference() {
        union() {
            // Plate, with a thicker band over the gasket land: the groove is cut in the band.
            translate([0, 0, gasket_groove[1]]) linear_extrude(height = lid_plate) lid_outline_2d();
            linear_extrude(height = t) difference() {
                lid_outline_2d();
                translate(gasket_path_centre) rounded_rect(gasket_path - [1, 1] * (gasket_groove[0] + 2 * min_wall), 1);
            }
            keepers();
            silica_rails();
        }
        // Gasket groove, underneath.
        translate([0, 0, -1]) linear_extrude(height = gasket_groove[1] + 1) gasket_groove_2d();
        // Screw holes.
        for (p = lid_screw_xy) translate([p[0], p[1], -1]) cylinder(d = screw_clearance_d, h = t + 2);
    }
}

module lid_outline_2d() {
    translate([0, (box_out_front_y + box_out_back_y + box_flange) / 2])
        rounded_rect([2 * (box_out_x + box_flange), box_out_back_y + box_flange - box_out_front_y], box_corner_r);
}

module gasket_groove_2d() {
    translate(gasket_path_centre) difference() {
        rounded_rect(gasket_path + [1, 1] * gasket_groove[0], 3 + gasket_groove[0] / 2);
        rounded_rect(gasket_path - [1, 1] * gasket_groove[0], 3 - gasket_groove[0] / 2);
    }
}

// Fingers: [x, y, size x, size y, lowest z in the box frame].
function keeper_list() = [
    for (sx = [-1, 1]) [sx * (battery_holder_size[0] / 2 - 4), battery_y + battery_holder_size[1] / 2, keeper_w, 8, battery_holder_size[2] + keeper_clear],
    [(tp4056_x[0] + tp4056_x[1]) / 2, (module_pcb_front_face_y + module_pcb_back_y) / 2, 8, keeper_w, module_bottom_z + tp4056_pcb[1] + keeper_clear],
    [(mt3608_x[0] + mt3608_x[1]) / 2, (module_pcb_front_face_y + module_pcb_back_y) / 2, 8, keeper_w, module_bottom_z + mt3608_pcb[1] + keeper_clear],
    [pir_x, pir_boss_t + pir_cup_depth() / 2, pir_cup_size[0] - 4, keeper_w, pir_z + pir_cup_size[1] / 2 + keeper_clear]
];

function pir_cup_depth() = pir_cup_wall + am312_pcb[2] + 2 * fit_snug + pir_cup_wall;

module keepers() {
    for (k = keeper_list()) {
        length = box_top_z - k[4];
        translate([k[0] - k[2] / 2, k[1] - k[3] / 2, -length]) cube([k[2], k[3], length + gasket_groove[1] + 0.01]);
    }
}

// Two L-shaped rails along X: the sachet slides in between them, flat under the lid.
module silica_rails() {
    s = silica_sachet_size;
    gap = s[0] + 2 * fit_loose;
    y0 = battery_y + 1;
    depth = s[2] + 1.6;
    for (side = [0, 1]) {
        y = side == 0 ? y0 - 1.6 : y0 + gap;
        lip = side == 0 ? 1.6 : -2;
        translate([silica_x[0], y, -depth]) cube([silica_x[1] - silica_x[0], 1.6, depth + gasket_groove[1] + 0.01]);
        translate([silica_x[0], side == 0 ? y + 1.6 - 0.01 : y - 2, -depth]) cube([silica_x[1] - silica_x[0], 2 + 0.01, 1.2]);
    }
}
