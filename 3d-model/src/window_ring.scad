// Window ring: holds the camera window disc on its O-ring, without glue.
//
// The disc is cut from a clear plastic bottle (the flattest part). It lies on the face of the
// window boss, over the O-ring. The ring goes on with its three lugs in the three slots of the
// boss, then turns clockwise by about 35 degrees. The O-ring pushes the lugs against the boss: it is the
// spring of the bayonet, and a small bump in the groove gives the click.
// The ring also stops the house from sliding forward: put it on last.
//
// Printed flange down. No support: the lugs overhang by 1.4 mm.
include <params.scad>
use <helpers.scad>

window_ring();

module window_ring() {
    translate([0, 0, window_ring_flange]) mirror([0, 0, 1]) ring_shape();
}

// Locked position: turned clockwise (seen from the front) by the bayonet twist from the entry slots.
module window_ring_in_place(turn = -bayonet_twist) {
    translate([0, window_boss_front - window_disc_t, camera_z]) rotate([90, 0, 0]) rotate(turn) ring_shape();
}

window_boss_front = house_out_front_y - window_boss_proud;

// Ring frame: z = 0 on the disc, +z outwards (towards the perch), the skirt goes to -z.
module ring_shape() {
    r_boss = window_boss_d / 2;
    r_skirt_in = r_boss + fit_slide;
    r_out = r_skirt_in + window_ring_wall + bayonet_lug[2];
    lens_to_disc = camera_y - (window_boss_front - window_disc_t);
    r_aperture_in = lens_aperture_r + lens_to_disc * camera_cone_slope + 0.5;
    r_aperture_out = r_aperture_in + window_ring_flange * camera_cone_slope;
    skirt = window_boss_proud + window_disc_t - 0.3;
    lug_far = window_disc_t + 1.2 + bayonet_lug[1];     // from the disc, back along the boss
    difference() {
        union() {
            translate([0, 0, -skirt]) cylinder(r = r_out, h = skirt + window_ring_flange);
        }
        // Aperture: a cone that keeps the whole field of view.
        translate([0, 0, -0.01]) cylinder(r1 = r_aperture_in, r2 = r_aperture_out, h = window_ring_flange + 0.02);
        // Inside of the skirt.
        translate([0, 0, -skirt - 1]) cylinder(r = r_skirt_in, h = skirt + 1);
        // Grip notches around the edge.
        for (a = [0 : 360 / 24 : 359]) rotate(a)
            translate([r_out + 0.6, 0, -skirt - 1]) cylinder(r = 1.2, h = skirt + window_ring_flange + 2, $fn = 12);
    }
    // Lugs, inside the skirt, at its back end.
    for (i = [0 : bayonet_lugs - 1]) rotate(90 + i * 360 / bayonet_lugs)
        translate([0, 0, -lug_far]) lug(r_skirt_in, bayonet_lug);
}

// One lug: an arc of bayonet_lug[0] on the inner face of radius r, height h along the axis,
// radial depth d inwards.
module lug(r, size) {
    arc = size[0] / r * 180 / PI;
    linear_extrude(height = size[1]) intersection() {
        difference() {
            circle(r = r + 0.01);
            circle(r = r - size[2]);
        }
        polygon([[0, 0], 2 * r * [cos(-arc / 2), sin(-arc / 2)], 2 * r * [1, 0], 2 * r * [cos(arc / 2), sin(arc / 2)]]);
    }
}
