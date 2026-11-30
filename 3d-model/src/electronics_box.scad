// Electronics box: the sealed compartment, inside the house, away from the seeds.
//
// Every bought part has its own place, held by slides or clips, without glue or tape:
//   - camera support: clips on two posts behind the round window, clicks every 5 degrees;
//   - 18650 holder: in a pocket on the floor, at the back (low centre of gravity);
//   - TP4056 and MT3608: slide down into card guides on the back wall, right above the battery;
//   - AM312: its cup slides down two guides that press its O-ring on the wall;
//   - two Wago connectors: in a holder in the front left corner;
//   - the silica gel sachet: in two rails under the lid, easy to change;
//   - the solar cable comes in from below through a PG7 cable gland.
// The lid has fingers that hold the battery, the modules and the PIR cup down.
// Seals: lid on a 2 mm cord in the lid groove, window disc on an O-ring, PIR dome in an
// O-ring, USB plug on an O-ring.
//
// Printed upright, floor on the bed. No support: the flange, the bosses and the shelves stand
// on 45 degree chamfers, the horizontal holes are teardrops.
include <params.scad>
use <helpers.scad>
use <joints.scad>

electronics_box();

module electronics_box() {
    translate([0, 0, box_floor]) electronics_box_shape();
}

module electronics_box_in_place() {
    translate([0, 0, box_z]) electronics_box_shape();
}

// The box in the box frame: z = 0 on the floor, inside.
module electronics_box_shape() {
    bayonet_bumps();
    difference() {
        union() {
            difference() {
                union() {
                    shell();
                    flange();
                    lid_screw_bosses();
                    window_boss();
                    pir_boss();
                    usb_boss();
                }
                inside();
            }
            // Inside the box.
            camera_posts();
            pir_cup_guides();
            battery_pocket();
            module_guides();
            wago_holder();
        }
        window_aperture();
        window_o_ring_groove();
        window_bayonet();
        pir_hole();
        usb_bore();
        gland_hole();
        lid_screw_pilots();
        camera_post_holes();
    }
}

// --------------------------------------------------------------------- shell

module shell() {
    translate([0, (box_out_front_y + box_out_back_y) / 2, -box_floor])
        rounded_box([2 * box_out_x, box_out_back_y - box_out_front_y, box_floor + box_top_z], box_corner_r);
}

module inside() {
    translate([0, box_inner_y / 2, 0]) rounded_box([box_inner_x, box_inner_y, box_top_z + 1], 1);
}

// Gasket land around the top: outwards on the sides and the back, inwards on the front
// (the house front wall is right in front of the box). 45 degree chamfers carry it.
module flange_outline_2d() {
    translate([0, (box_out_front_y + box_out_back_y + box_flange) / 2])
        rounded_rect([2 * (box_out_x + box_flange), box_out_back_y + box_flange - box_out_front_y], box_corner_r);
}

module flange() {
    land = box_flange - box_wall;
    difference() {
        hull() {
            translate([0, 0, box_top_z - box_flange_t]) linear_extrude(height = box_flange_t) flange_outline_2d();
            translate([0, 0, box_top_z - box_flange_t - box_flange]) linear_extrude(height = 0.01)
                translate([0, (box_out_front_y + box_out_back_y) / 2])
                    rounded_rect([2 * box_out_x, box_out_back_y - box_out_front_y], box_corner_r);
        }
        translate([0, 0, -50]) linear_extrude(height = 100) translate([0, box_inner_y / 2])
            rounded_rect([box_inner_x, box_inner_y], 1);
    }
    // Inward land along the front wall, on a 45 degree chamfer.
    translate([0, 0, box_top_z]) mirror([0, 0, 1]) extrude_along_x(box_inner_x)
        polygon([[0, 0], [land, 0], [land, box_flange_t], [0, box_flange_t + land]]);
}

module lid_screw_bosses() {
    for (p = lid_screw_xy) translate([p[0], p[1], box_top_z - lid_screw_boss_length]) {
        cylinder(d = lid_screw_boss_d, h = lid_screw_boss_length);
        // 45 degree cone under the boss.
        translate([0, 0, -lid_screw_boss_d / 2]) cylinder(d1 = 0.1, d2 = lid_screw_boss_d, h = lid_screw_boss_d / 2 + 0.01);
    }
}

module lid_screw_pilots() {
    for (p = lid_screw_xy) translate([p[0], p[1], box_top_z - screw_bite - 1]) cylinder(d = screw_pilot_d, h = screw_bite + 2);
}

// -------------------------------------------------------------- camera window

// The boss goes through the house front wall and stands out of it by window_boss_proud.
// Behind the house wall a chin carries it at 45 degrees; the proud part is a plain cylinder
// for the bayonet ring.
module window_boss() {
    house_face = house_out_front_y;
    // The chin stops at the underside of the box: the base pad is right under it.
    intersection() {
        translate([-100, -100, -box_floor]) cube([200, 200, 200]);
        translate([0, 0, cam_z]) {
        hull() {
            translate([0, box_out_front_y + 0.01, 0]) rotate([90, 0, 0]) linear_extrude(height = 0.01) rotate(180) teardrop_2d(window_boss_d / 2);
            translate([0, house_face + 0.5, 0]) rotate([90, 0, 0]) linear_extrude(height = 0.01) rotate(180) teardrop_2d(window_boss_d / 2);
        }
        translate([0, house_face + 0.51, 0]) rotate([90, 0, 0]) cylinder(d = window_boss_d, h = window_boss_proud + 0.51);
        }
    }
}

// The camera looks through a cone that holds the whole field at every tilt.
// Teardrop sections, point up: the top of the opening prints without support.
module window_aperture() {
    function r_at(y) = lens_aperture_r + (camera_y - y) * camera_cone_slope + 0.5;
    front = window_boss_front_y_local();
    translate([0, 0, cam_z]) hull() {
        translate([0, 1, 0]) rotate([90, 0, 0]) linear_extrude(height = 0.01) teardrop_2d(r_at(1));
        translate([0, front - 0.01, 0]) rotate([90, 0, 0]) linear_extrude(height = 0.01) teardrop_2d(r_at(front));
    }
}

function window_boss_front_y_local() = house_out_front_y - window_boss_proud;

module window_o_ring_groove() {
    translate([0, window_boss_front_y_local() - 0.01, cam_z]) rotate([90, 0, 0])
        o_ring_face_groove(o_ring_window_groove[0], o_ring_window_groove[1], o_ring_window_groove[2]);
}

// Bayonet: an axial entry slot per lug, then a groove around the boss. A small bump near the
// end of each groove gives the click.
module window_bayonet() {
    front = window_boss_front_y_local();
    groove_front = front + window_ring_land();
    r_in = window_boss_d / 2 - bayonet_lug[2] - fit_slide;
    translate([0, 0, cam_z]) rotate([90, 0, 0]) {
        // Groove: from groove_front back over the lug height plus clearance.
        translate([0, 0, -groove_front - bayonet_lug[1] - 2 * fit_slide])
            ring_sector(r_in, window_boss_d / 2 + 1, bayonet_lug[1] + 2 * fit_slide, 360);
        for (i = [0 : bayonet_lugs - 1]) rotate(window_lug_angle(i))
            translate([0, 0, -groove_front - 0.01])
                ring_sector(r_in, window_boss_d / 2 + 1, groove_front - front + 0.02, window_lug_arc());
    }
}

// One bump per lug on the bearing face of each bayonet groove, near the end of the twist. The
// lug rides over it by squeezing the O-ring a little more: that is the click.
module bayonet_bumps() {
    bump = 0.3;
    // Window, same frame as window_bayonet(): local z = -y. The lugs bear on the back face of the land.
    land_back = -(window_boss_front_y_local() + window_ring_land());
    translate([0, 0, cam_z]) rotate([90, 0, 0])
        for (i = [0 : bayonet_lugs - 1]) rotate(window_lug_angle(i) - bayonet_twist + lug_half_arc(window_boss_d / 2) + 4)
            translate([window_boss_d / 2 - bayonet_lug[2] / 2, 0, land_back])
                scale([bayonet_lug[2], 2, 2 * bump]) sphere(d = 1, $fn = 12);
    // USB bore, same frame as usb_bore(): local z = +x. The lugs bear on the outer face of the groove.
    translate([0, usb_y, usb_z]) rotate([0, 90, 0]) rotate([0, 0, 90])
        for (i = [0 : bayonet_lugs - 1]) rotate(90 + i * 360 / bayonet_lugs - bayonet_twist + lug_half_arc(usb_bore_d / 2) + 4)
            translate([usb_bore_d / 2 + bayonet_lug[2] / 2, 0, usb_bore_groove[0] + usb_bore_groove[1]])
                scale([bayonet_lug[2], 2, 2 * bump]) sphere(d = 1, $fn = 12);
}

function lug_half_arc(r) = bayonet_lug[0] / r * 90 / PI;

// The flange of the ring rests on the disc; the lugs sit this far behind the boss face.
function window_ring_land() = 1.2;
function window_lug_angle(i) = 90 + i * 360 / bayonet_lugs;
function window_lug_arc() = bayonet_lug[0] / (window_boss_d / 2) * 180 / PI + 4;

// Ring sector from angle 0 to arc, between r_in and r_out, from z = 0 to height.
module ring_sector(r_in, r_out, height, arc) {
    linear_extrude(height = height) difference() {
        intersection() {
            circle(r = r_out);
            if (arc < 360) polygon(concat([[0, 0]], [for (a = [-arc / 2 : arc / 8 : arc / 2]) 2 * r_out * [cos(a), sin(a)]]));
        }
        circle(r = r_in);
    }
}

// ------------------------------------------------------------------------ PIR

// Inside the front wall: the wall is thicker around the PIR hole, for the O-ring counterbore.
module pir_boss() {
    translate([pir_x, -0.01, pir_z]) rotate([-90, 0, 0])
        cylinder(d = pir_counterbore[0] + 4, h = pir_boss_t + 0.01);
}

module pir_hole() {
    translate([pir_x, 0, pir_z]) {
        // The dome goes through.
        translate([0, pir_boss_t + 1, 0]) rotate([90, 0, 0]) linear_extrude(height = box_wall + pir_boss_t + 2)
            teardrop_2d((am312_dome_d + 2 * fit_slide) / 2);
        // The O-ring sits in this counterbore, on the inner face of the boss.
        translate([0, pir_boss_t + 0.01, 0]) rotate([90, 0, 0]) cylinder(d = pir_counterbore[0], h = pir_counterbore[1]);
    }
}

// Two guides hold the PIR cup against the wall. Their lips lean: the lower the cup goes, the
// harder it presses the O-ring. The cup rests on a ledge at the bottom.
module pir_cup_guides() {
    cup = pir_cup_size;
    depth = pir_cup_depth();
    bottom = pir_cup_bottom_z();
    top = bottom + cup[1] + 6;
    rail_y = pir_boss_t + depth + fit_slide + pir_wedge + 1.6;
    face = pir_boss_t;
    for (side = [-1, 1]) {
        inner = pir_x + side * (cup[0] / 2 + fit_slide);
        x_rail = side > 0 ? inner : inner - 2;
        // Rail, with a 45 degree chamfer under it down to the wall.
        hull() {
            translate([x_rail, 0, bottom - 3]) cube([2, rail_y, top - bottom + 3]);
            translate([x_rail, 0, bottom - 3 - rail_y]) cube([2, 0.01, 0.01]);
        }
        // Lip over the back of the cup: wedge-shaped, tight at the bottom.
        x_lip = side > 0 ? inner - 1.5 : inner;
        hull() {
            translate([x_lip, face + depth + fit_slide + pir_wedge, top - 0.01]) cube([1.5 + 0.01, 1.6, 0.01]);
            translate([x_lip, face + depth - 0.1, bottom]) cube([1.5 + 0.01, rail_y - face - depth + 0.1, 0.01]);
            translate([x_lip, face + depth - 0.1 + 1.6, bottom - 1.6]) cube([1.5 + 0.01, rail_y - face - depth - 1.5, 0.01]);
        }
    }
    // Ledge under the cup, with a 45 degree chamfer down to the wall.
    hull() {
        translate([pir_x - cup[0] / 2 - fit_slide, 0, bottom - 3]) cube([cup[0] + 2 * fit_slide, face + depth, 3]);
        translate([pir_x - cup[0] / 2 - fit_slide, 0, bottom - 3 - face - depth]) cube([cup[0] + 2 * fit_slide, 0.01, 0.01]);
    }
}

function pir_cup_bottom_z() = pir_z - pir_cup_size[1] / 2;
function pir_cup_depth() = pir_cup_wall + am312_pcb[2] + 2 * fit_snug + pir_cup_wall;

// ------------------------------------------------------------------- USB-C

module usb_boss() {
    translate([box_out_x - 0.01, usb_y, usb_z]) rotate([0, 90, 0]) rotate([0, 0, 90])
        linear_extrude(height = usb_boss_face_x - box_out_x + 0.01) rotate(180) teardrop_2d(usb_boss_d / 2);
}

// Bore for the cable plug, a groove inside it for the lugs of the plug, the entry slots, and
// the face groove... on the plug. Teardrop, point up.
module usb_bore() {
    translate([box_x - 1, usb_y, usb_z]) rotate([0, 90, 0]) rotate([0, 0, 90]) {
        linear_extrude(height = usb_boss_length + 2) teardrop_2d(usb_bore_d / 2);
        // Lug groove.
        translate([0, 0, usb_bore_groove[0] - box_x + 1]) cylinder(r = usb_bore_d / 2 + bayonet_lug[2] + fit_slide, h = usb_bore_groove[1]);
        // Entry slots, from the boss face to the groove.
        for (i = [0 : bayonet_lugs - 1]) rotate(90 + i * 360 / bayonet_lugs)
            translate([0, 0, usb_bore_groove[0] - box_x + 1])
                ring_sector(usb_bore_d / 2 - 1, usb_bore_d / 2 + bayonet_lug[2] + fit_slide, usb_boss_length + 2, bayonet_lug[0] / (usb_bore_d / 2) * 180 / PI + 6);
    }
}

// ------------------------------------------------------------- camera posts

// Two posts on the front wall carry the pins of the camera support. A vertical groove leads
// each pin down to its hole; around the hole, dimples give a click at every tilt step.
module camera_posts() {
    for (side = [-1, 1]) {
        x0 = side > 0 ? post_u_in : -post_u_in - post_width;
        translate([x0, 0, 0]) cube([post_width, camera_y + pin_d / 2 + 2.6, cam_z + pin_d / 2 + 8]);
    }
}

module camera_post_holes() {
    for (side = [-1, 1]) translate([side * post_u_in, camera_y, cam_z]) mirror([side < 0 ? 1 : 0, 0, 0]) pin_socket_cut();
}

// -------------------------------------------------------------- battery pocket

// Low walls around the holder, with gaps at both ends for the wires.
module battery_pocket() {
    s = battery_holder_size;
    in_low = [-s[0] / 2 - fit_loose, battery_y - fit_loose];
    in_high = [s[0] / 2 + fit_loose, battery_back_y + fit_loose];
    difference() {
        translate([in_low[0] - battery_pocket_wall, in_low[1] - battery_pocket_wall, 0])
            cube([in_high[0] - in_low[0] + 2 * battery_pocket_wall, in_high[1] - in_low[1] + 2 * battery_pocket_wall, battery_pocket_height]);
        translate([in_low[0], in_low[1], -1]) cube([in_high[0] - in_low[0], in_high[1] - in_low[1], battery_pocket_height + 2]);
        // Wire gaps at both ends.
        for (x = [in_low[0] - battery_pocket_wall - 1, in_high[0] - 1])
            translate([x, battery_y + 4, -1]) cube([battery_pocket_wall + 2, s[1] - 8, battery_pocket_height + 2]);
    }
}

// --------------------------------------------------------------- module guides

// Card guides: each board slides down by its two short edges, and a ledge stops it at
// module_bottom_z. At the USB end of the TP4056 there is no rib in front of the board: the
// USB-C receptacle goes into the bore there.
module module_guides() {
    card_guide(tp4056_x[0], 1);
    card_guide(box_x, -1, front_rib = false);
    card_guide(mt3608_x[1], -1);
    card_guide(-box_x, 1);
}

// ----------------------------------------------------------------- Wago connectors

// Two Wago 221-412 lie side by side, wire openings towards +X.
module wago_holder() {
    s = wago_holder;
    w = 1.6;
    difference() {
        translate([wago_pos[0] - 0.01, wago_pos[1] - w, 0]) cube([s[0] + w, s[1] + 2 * w, s[2]]);
        translate([wago_pos[0], wago_pos[1], 0.01]) cube([s[0], s[1], s[2]]);
        translate([wago_pos[0] + s[0] - 1, wago_pos[1] + 2, 1]) cube([w + 2, s[1] - 4, s[2]]);
    }
}

// --------------------------------------------------------------- cable gland

module gland_hole() {
    translate([gland_xy[0], gland_xy[1], -box_floor - 1]) cylinder(d = gland_hole_d, h = box_floor + 2);
}
