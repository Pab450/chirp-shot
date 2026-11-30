// House: the Falu-red shell over the electronics box. It keeps the rain off the box and
// carries the two roof slopes.
//
// - Saltbox gables: a short front slope (45 degrees) and a long back slope (40 degrees) for
//   the solar panel.
// - Board-and-batten cladding, corner boards.
// - Round windows: the camera window (the box boss and its ring come through it), the PIR
//   window (the dome looks out through a 50 degree cone), the USB window on the right gable
//   (the plug comes through it), and a blind one on the left gable.
// - Inside, at the bottom of each side wall, three short rails take the dovetail tenons of
//   the base: drop the house 8 mm in front of its place, slide it back. The window ring and
//   the USB plug then stop it from sliding forward.
// - Four blocks under the roof, near the ridge, take the four roof screws.
//
// Printed upright. No support: every overhang is 45 degrees or less, the holes are teardrops,
// the rail grooves are short bridges.
include <params.scad>
use <helpers.scad>
use <joints.scad>

house();

module house() {
    translate([0, 0, -base_top_z]) house_shape();
}

module house_in_place() {
    house_shape();
}

module house_shape() {
    difference() {
        union() {
            walls();
            intersection() {
                union() {
                    cladding();
                    porthole_frames();
                }
                trim_clip();
            }
            rails();
            roof_gussets();
        }
        window_hole();
        pir_porthole();
        usb_porthole();
        blind_portholes();
        rail_grooves();
        roof_screw_holes();
        translate([0, 0, base_top_z - 50]) cube([500, 500, 100], center = true);   // flat bottom
    }
}

// ------------------------------------------------------------------ profile

module house_profile_2d() {
    polygon([
        [house_out_front_y, base_top_z],
        [house_out_front_y, roof_under_z(house_out_front_y)],
        [ridge_y, ridge_z],
        [house_out_back_y, roof_under_z(house_out_back_y)],
        [house_out_back_y, base_top_z]
    ]);
}

// Everything under the roof, in the (Y, Z) plane.
module under_roof_2d() {
    far = 400;
    polygon([
        [ridge_y - far, roof_under_z(ridge_y - far)],
        [ridge_y, ridge_z],
        [ridge_y + far, roof_under_z(ridge_y + far)],
        [ridge_y + far, -far],
        [ridge_y - far, -far]
    ]);
}

module walls() {
    difference() {
        extrude_along_x(house_width) house_profile_2d();
        translate([-house_in_x, house_in_front_y, base_top_z - 1]) cube([2 * house_in_x, house_in_back_y - house_in_front_y, 400]);
    }
}

// Trim stays under the roof, above the base, and outside the walls.
module trim_clip() {
    difference() {
        intersection() {
            extrude_along_x(house_width + 20) under_roof_2d();
            translate([-200, -200, base_top_z]) cube([400, 400, 300]);
        }
        translate([-house_in_x, house_in_front_y, 0]) cube([2 * house_in_x, house_in_back_y - house_in_front_y, 300]);
    }
}

// ----------------------------------------------------------------- cladding

function batten_positions(low, high) =
    let (count = floor((high - low) / batten_spacing))
    [for (i = [0 : count]) low + (high - low - count * batten_spacing) / 2 + i * batten_spacing];

module cladding() {
    difference() {
        battens();
        batten_keepouts();
    }
    corner_boards();
}

module battens() {
    x_limit = house_out_x - corner_board_width - batten_spacing / 2;
    for (x = batten_positions(-x_limit, x_limit)) {
        translate([x - batten_width / 2, house_out_front_y - trim_depth, 0]) cube([batten_width, trim_depth + 0.01, 300]);
        translate([x - batten_width / 2, house_out_back_y - 0.01, 0]) cube([batten_width, trim_depth + 0.01, 300]);
    }
    for (y = batten_positions(house_out_front_y + corner_board_width + batten_spacing / 2,
                              house_out_back_y - corner_board_width - batten_spacing / 2))
        for (side = [-1, 1])
            translate([side * (house_out_x + trim_depth / 2), y, 150]) cube([trim_depth + 0.02, batten_width, 300], center = true);
}

module corner_boards() {
    for (sx = [-1, 1], face_y = [house_out_front_y, house_out_back_y]) {
        inward = face_y < 0 ? 1 : -1;
        x_outer = sx * (house_out_x + trim_depth);
        x_inner = sx * (house_out_x - corner_board_width);
        y_outer = face_y - inward * trim_depth;
        y_inner = face_y + inward * corner_board_width;
        translate([min(x_outer, x_inner), min(y_outer, y_inner), 0]) cube([abs(x_outer - x_inner), abs(y_outer - y_inner), 300]);
    }
}

// Bare wall around the windows, so the battens frame them.
module batten_keepouts() {
    margin = 2;
    translate([0, house_out_front_y + 1, camera_z]) rotate([90, 0, 0]) cylinder(r = window_ring_d / 2 + margin, h = 20);
    for (x = [-pir_x, pir_x]) translate([x, house_out_front_y + 1, box_z + pir_z]) rotate([90, 0, 0])
        cylinder(r = pir_window_r() + porthole_frame + margin, h = 20);
    for (side = [-1, 1]) translate([side * (house_out_x - 1), usb_y, box_z + usb_z]) rotate([0, side * 90, 0])
        cylinder(r = usb_window_r() + porthole_frame + margin, h = 20);
}

// ------------------------------------------------------------------ windows

function pir_window_r() = am312_dome_d / 2 + 1;     // the tip of the dome comes into this hole
function usb_window_r() = usb_plug_d / 2 + 0.5;

// Camera window: the window boss of the box goes through, with its 45 degree chin under it.
module window_hole() {
    r = window_boss_d / 2 + 0.6;
    translate([0, house_in_front_y + 1, camera_z]) rotate([90, 0, 0]) linear_extrude(height = house_wall + trim_depth + 2) {
        // Flat top under the window ring: the ring hides the hole, the top prints as a short bridge.
        teardrop_flat_2d(r, r + 2);
        intersection() {
            rotate(180) teardrop_2d(r);
            translate([-r * 2, box_bottom_z - camera_z - 0.6]) square([r * 4, r * 4]);
        }
    }
}

// The PIR boss goes through a round hole; the dome looks out through a cone of pir_porthole_cone.
module pir_porthole() {
    r = pir_window_r();
    translate([pir_x, house_in_front_y + 1, box_z + pir_z]) rotate([90, 0, 0]) {
        linear_extrude(height = house_wall + 2) teardrop_flat_2d(r, r + 1);
        translate([0, 0, 1 + house_wall * 0.4]) cylinder(r1 = r, r2 = r + house_wall * tan(pir_porthole_cone), h = house_wall * 0.6 + trim_depth + 1);
    }
}

// USB window on the right gable: the plug comes through. Teardrop, point up.
module usb_porthole() {
    translate([house_in_x - 1, usb_y, box_z + usb_z]) rotate([90, 0, 90])
        linear_extrude(house_wall + trim_depth + 2) teardrop_flat_2d(usb_window_r(), usb_window_r() + 1.5);
}

// Blind windows, for the look: left of the camera, and on the left gable.
module blind_portholes() {
    translate([-pir_x, house_out_front_y + 1.2, box_z + pir_z]) rotate([90, 0, 0]) cylinder(r = pir_window_r(), h = 5);
    translate([-house_out_x + 1.2, usb_y, box_z + usb_z]) rotate([0, -90, 0]) cylinder(r = usb_window_r(), h = 5);
}

// A ring with a 45 degree outer bevel around each round window.
module porthole_frames() {
    module ring(centre, axis_rotation, r) translate(centre) rotate(axis_rotation)
        cylinder(r1 = r + porthole_frame, r2 = r + porthole_frame - trim_depth, h = trim_depth);
    for (x = [-pir_x, pir_x]) ring([x, house_out_front_y + 0.01, box_z + pir_z], [90, 0, 0], pir_window_r());
    for (side = [-1, 1]) ring([side * (house_out_x - 0.01), usb_y, box_z + usb_z], [0, side * 90, 0], usb_window_r());
}

// ----------------------------------------------------------------- rails

// One short rail per tenon of the base, at the bottom of each side wall, inside. Each rail has
// a dovetail groove from the tenon place to house_slide in front of it, and a straight
// opening there where the tenon comes in.
module rails() {
    for (side = [-1, 1], i = [0 : dovetail_segments - 1]) {
        seg = tenon_segment(i);
        translate([side > 0 ? house_in_x - house_rail_width : -house_in_x - 0.01, seg[0] - 4, base_top_z])
            cube([house_rail_width + 0.01, seg[1] - seg[0] + house_slide + 8, house_rail_height]);
    }
}

module rail_grooves() {
    for (side = [-1, 1], i = [0 : dovetail_segments - 1]) {
        seg = tenon_segment(i);
        translate([side * tenon_x(), 0, base_top_z]) {
            translate([0, seg[0] - fit_slide, 0]) extrude_along_y(seg[1] - seg[0] + house_slide + 2 * fit_slide)
                tenon_2d(fit_slide);
            translate([0, seg[0] + house_slide - fit_slide, 0]) extrude_along_y(seg[1] - seg[0] + 2 * fit_slide)
                translate([-(dovetail_neck / 2 + dovetail + fit_slide), -1]) square([2 * (dovetail_neck / 2 + dovetail + fit_slide), dovetail + fit_slide + 1]);
        }
    }
}

// ------------------------------------------------------------- roof fixings

// Screw points, in plan: two under each slope, near the ridge, high above the box lid. The
// screws go in from above, through the slab, into a block inside each gable.
function roof_screw_points() = [for (sx = [-1, 1], side = [-1, 1])
    [sx * roof_screw_x, ridge_y + (side > 0 ? roof_screw_from_ridge * cos(roof_tilt) : -roof_front_screw_from_ridge * cos(roof_front_tilt))]];
function roof_normal_tilt(y) = y > ridge_y ? -roof_tilt : roof_front_tilt;

// Blocks inside the gables, right under the roof, around the screw points. Their underside is
// a 45 degree slope.
module roof_gussets() {
    for (p = roof_screw_points()) {
        side = sign(p[0]);
        intersection() {
            extrude_along_x(house_width) under_roof_2d();
            translate([0, p[1] - roof_gusset[0] / 2, 0]) extrude_along_y(roof_gusset[0])
                polygon([
                    [side * (house_in_x + 0.5), roof_under_z(p[1]) - roof_gusset[2] - roof_gusset[1] - 0.5],
                    [side * (house_in_x + 0.5), ridge_z + 10],
                    [side * (house_in_x - roof_gusset[1]), ridge_z + 10],
                    [side * (house_in_x - roof_gusset[1]), roof_under_z(p[1]) - roof_gusset[2]]
                ]);
        }
    }
}

// Pilot holes along the roof normal, for the screws that come through the slab.
module roof_screw_holes() {
    for (p = roof_screw_points()) translate([p[0], p[1], roof_under_z(p[1])]) rotate([roof_normal_tilt(p[1]), 0, 0])
        translate([0, 0, -(screw_length - roof_thickness) - 1]) cylinder(d = screw_pilot_d, h = screw_length - roof_thickness + 2);
}
