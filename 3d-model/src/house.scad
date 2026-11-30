// House: the hollow shell that hides the electronics box and carries the roof.
// Saltbox profile on the gables, vertical board-and-batten cladding, corner boards, a skirt,
// a framed front window (the camera boss of the box fills it), a round window for the PIR,
// decorative round windows, and a round window on the right gable for the USB plug.
// Open at the bottom. It goes on 4 mm in front of its place, slides back over the camera
// boss, and two screws from under the base hold it. Four screws from inside hold the roof.
// Printed upright, as drawn. No support needed: every overhang is 45 degrees or less.
include <params.scad>
use <helpers.scad>
use <electronics_box.scad>

house();

module house() {
    translate([0, 0, -house_bottom_z]) house_shape();
}

module house_in_place() {
    house_shape();
}

// The house in the plan frame (z = 0 is the ground).
module house_shape() {
    difference() {
        union() {
            house_walls();
            intersection() {
                union() {
                    cladding();
                    front_window_trim();
                    porthole_rings();
                }
                trim_clip();
            }
            roof_gussets();
            house_screw_bosses();
        }
        translate([0, 0, box_z]) camera_boss_solid(0.3, 10);
        pir_porthole_hole();
        blind_porthole_recesses();
        usb_porthole_hole();
        roof_screw_counterbores();
        house_screw_pilot_holes();
        translate([0, 0, house_bottom_z - 50]) cube([500, 500, 100], center = true);   // flat bottom
    }
}

// ------------------------------------------------------------------ profile

// Saltbox outline of the gables, in the (Y, Z) plane.
module house_profile_2d() {
    polygon([
        [house_front_y, house_bottom_z],
        [house_front_y, roof_under_z(house_front_y)],
        [ridge_y, roof_ridge_z],
        [house_back_y, roof_under_z(house_back_y)],
        [house_back_y, house_bottom_z]
    ]);
}

// Everything under the roof, in the (Y, Z) plane. The bottom edge stays under the far ends
// of the roof planes, so the polygon never crosses itself.
module under_roof_2d() {
    far = 400;
    bottom = roof_under_z(ridge_y + far) - 10;
    polygon([
        [ridge_y - far, roof_under_z(ridge_y - far)],
        [ridge_y, roof_ridge_z],
        [ridge_y + far, roof_under_z(ridge_y + far)],
        [ridge_y + far, bottom],
        [ridge_y - far, bottom]
    ]);
}

module house_walls() {
    difference() {
        extrude_along_x(house_width) house_profile_2d();
        intersection() {
            extrude_along_x(2 * house_inner_x) under_roof_2d();
            translate([-house_inner_x, house_inner_front_y, house_bottom_z - 2])
                cube([2 * house_inner_x, house_inner_back_y - house_inner_front_y, roof_ridge_z + 10]);
        }
    }
}

// Trim stays under the roof, above the base, and outside the walls.
module trim_clip() {
    difference() {
        intersection() {
            extrude_along_x(house_width + 20) under_roof_2d();
            translate([-200, -200, house_bottom_z]) cube([400, 400, 300]);
        }
        translate([-house_inner_x, house_inner_front_y, 0])
            cube([2 * house_inner_x, house_inner_back_y - house_inner_front_y, 300]);
    }
}

// ----------------------------------------------------------------- cladding

module cladding() {
    difference() {
        battens();
        batten_keepouts();
    }
    corner_boards();
    skirt();
}

function batten_positions(low, high) =
    let (count = floor((high - low) / batten_spacing))
    [for (i = [0 : count]) low + (high - low - count * batten_spacing) / 2 + i * batten_spacing];

module battens() {
    x_limit = house_width / 2 - corner_board_width - batten_spacing / 2;
    for (x = batten_positions(-x_limit, x_limit)) {
        translate([x - batten_width / 2, house_front_y - trim_depth, 0])
            cube([batten_width, trim_depth + 0.01, 300]);
        translate([x - batten_width / 2, house_back_y - 0.01, 0])
            cube([batten_width, trim_depth + 0.01, 300]);
    }
    for (y = batten_positions(house_front_y + corner_board_width + batten_spacing / 2,
                              house_back_y - corner_board_width - batten_spacing / 2))
        for (side = [-1, 1])
            translate([side * (house_width / 2 + trim_depth / 2), y, 150])
                cube([trim_depth + 0.02, batten_width, 300], center = true);
}

module corner_boards() {
    for (sx = [-1, 1], face_y = [house_front_y, house_back_y]) {
        inward = face_y < 0 ? 1 : -1;
        x_outer = sx * (house_width / 2 + trim_depth);
        x_inner = sx * (house_width / 2 - corner_board_width);
        y_outer = face_y - inward * trim_depth;
        y_inner = face_y + inward * corner_board_width;
        translate([min(x_outer, x_inner), min(y_outer, y_inner), 0])
            cube([abs(x_outer - x_inner), abs(y_outer - y_inner), 300]);
    }
}

module skirt() {
    translate([0, (house_front_y + house_back_y) / 2, 0])
        linear_extrude(height = house_bottom_z + skirt_height)
            square([house_width + 2 * skirt_depth, house_depth + 2 * skirt_depth], center = true);
}

// Bare wall around the windows, so the battens frame them.
module batten_keepouts() {
    margin = 2;
    on_front_face(20, -10) offset(delta = margin) front_window_outline_2d(true);
    for (x = [-pir_x, pir_x])
        translate([x, house_front_y + 1, pir_z]) rotate([90, 0, 0])
            cylinder(r = porthole_ring_r(pir_hole_d) + margin, h = 20);
    for (side = [-1, 1]) {
        translate([side * (house_width / 2 - 1), usb_hole_y, box_z + usb_hole_z]) rotate([0, side * 90, 0])
            cylinder(r = porthole_ring_r(usb_porthole_d) + margin, h = 20);
    }
}

// ------------------------------------------------------------- front window

pir_z = box_z + pir_z_local;
window_hole_grow = 0.3;
frame_size = [window_boss_width + 2 * (window_hole_grow + window_frame_width),
              window_boss_top - window_boss_bottom + 2 * (window_hole_grow + window_frame_width)];
frame_centre_z = box_z + (window_boss_top + window_boss_bottom) / 2;
frame_bottom_z = frame_centre_z - frame_size[1] / 2;
sill_width = frame_size[0] + 8;

// Places a 2D shape drawn in the (X, Z) plane on the front face, sticking out by depth.
// start: where the extrusion starts, measured outward from the face (negative = inside the wall).
module on_front_face(depth, start) {
    translate([0, house_front_y - start, 0]) rotate([90, 0, 0]) linear_extrude(height = depth) children();
}

// Frame and sill seen from the front. with_sill = false: the frame alone.
module front_window_outline_2d(with_sill) {
    translate([camera_x, frame_centre_z]) rounded_rect(frame_size, window_boss_radius + window_frame_width);
    if (with_sill)
        translate([camera_x - sill_width / 2, frame_bottom_z - window_sill_height]) square([sill_width, window_sill_height]);
}

// The frame stands proud of the facade with 45 degree edges, and a sill sits under it
// with a 45 degree underside.
module front_window_trim() {
    // Frame: a 45 degree bevel all around.
    hull() {
        on_front_face(0.01, -0.01) front_window_outline_2d(false);
        on_front_face(0.01, window_frame_depth - 0.01)
            translate([camera_x, frame_centre_z])
                rounded_rect(frame_size - [2, 2] * window_frame_depth, window_boss_radius + window_frame_width);
    }
    // Sill.
    hull() {
        on_front_face(0.01, -0.01) translate([camera_x - sill_width / 2, frame_bottom_z - window_sill_height - window_sill_depth])
            square([sill_width, window_sill_height + window_sill_depth]);
        on_front_face(0.01, window_sill_depth - 0.01) translate([camera_x - sill_width / 2, frame_bottom_z - window_sill_height])
            square([sill_width, window_sill_height]);
    }
}

// --------------------------------------------------------------- portholes

function porthole_ring_r(hole_d) = hole_d / 2 + house_wall * tan(pir_porthole_cone) + porthole_frame_width;

// A ring with a 45 degree outer bevel, on a wall. axis_rotation turns +Z to the wall normal.
module porthole_ring(centre, axis_rotation, hole_d) {
    r = porthole_ring_r(hole_d);
    translate(centre) rotate(axis_rotation)
        cylinder(r1 = r, r2 = r - window_frame_depth, h = window_frame_depth);
}

module porthole_rings() {
    front_normal = [90, 0, 0];
    for (x = [-pir_x, pir_x])
        porthole_ring([x, house_front_y + 0.01, pir_z], front_normal, pir_hole_d);
    for (side = [-1, 1]) {
        normal = [0, side * 90, 0];
        porthole_ring([side * (house_width / 2 - 0.01), usb_hole_y, box_z + usb_hole_z], normal, usb_porthole_d);
    }
}

// The PIR looks out through a cone that widens towards the outside.
module pir_porthole_hole() {
    r_inner = pir_hole_d / 2 + 0.2;
    depth = house_wall + window_frame_depth;
    translate([pir_x, house_inner_front_y + 0.01, pir_z]) rotate([90, 0, 0])
        cylinder(r1 = r_inner, r2 = r_inner + depth * tan(pir_porthole_cone), h = depth + 0.02);
}

// Decorative round windows: shallow recesses with the same look as the PIR window.
module blind_porthole_recesses() {
    recess_r = pir_hole_d / 2 + house_wall * tan(pir_porthole_cone);
    translate([-pir_x, house_front_y + porthole_blind_depth, pir_z]) rotate([90, 0, 0])
        cylinder(r = recess_r, h = porthole_blind_depth + window_frame_depth + 1);
    usb_r = usb_porthole_d / 2;
    translate([-house_width / 2 + porthole_blind_depth, usb_hole_y, box_z + usb_hole_z]) rotate([0, -90, 0])
        cylinder(r = usb_r, h = porthole_blind_depth + window_frame_depth + 1);
}

// Teardrop, point up: the wall prints upright, and a round hole this big would overhang past 45 degrees.
module usb_porthole_hole() {
    translate([house_inner_x - 1, usb_hole_y, box_z + usb_hole_z]) rotate([90, 0, 90])
        linear_extrude(house_wall + window_frame_depth + 2) teardrop_2d(usb_porthole_d / 2);
}

// --------------------------------------------------------------- fixings

// Blocks inside the gables, right under the roof. Their underside is a 45 degree slope.
module roof_gussets() {
    for (point = roof_screw_points) {
        side = sign(point[0]);
        intersection() {
            extrude_along_x(house_width) under_roof_2d();
            translate([0, point[1] - gusset_width / 2, 0]) extrude_along_y(gusset_width)
                polygon([
                    [side * (house_inner_x + 0.5), roof_under_z(point[1]) - gusset_height - gusset_depth - 0.5],
                    [side * (house_inner_x + 0.5), roof_ridge_z + 10],
                    [side * (house_inner_x - gusset_depth), roof_ridge_z + 10],
                    [side * (house_inner_x - gusset_depth), roof_under_z(point[1]) - gusset_height]
                ]);
        }
    }
}

// Each roof screw goes up along the roof normal; its head sits gusset_screw_seat under the roof.
module roof_screw_counterbores() {
    for (point = roof_screw_points) {
        tilt = point[1] > ridge_y ? -roof_tilt : roof_tilt;
        translate([point[0], point[1], roof_under_z(point[1])]) rotate([tilt, 0, 0]) {
            translate([0, 0, -50]) cylinder(d = m3_clearance_d, h = 51);
            translate([0, 0, -50]) cylinder(d = m3_head_d + 0.5, h = 50 - gusset_screw_seat);
        }
    }
}

module house_screw_bosses() {
    for (centre = house_screw_boss_centres)
        translate([centre[0], centre[1], house_bottom_z])
            cylinder(d = house_screw_boss_d, h = house_screw_boss_height);
}

module house_screw_pilot_holes() {
    for (centre = house_screw_boss_centres)
        translate([centre[0], centre[1], house_bottom_z - 1])
            cylinder(d = m3_pilot_d, h = house_pilot_depth + 1);
}
