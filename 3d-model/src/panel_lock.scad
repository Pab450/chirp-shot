// Panel lock: the bar that holds the lower edge of the solar panel in the back slope.
//
// Slide it from the right through the five posts, over the edge of the panel. The flexible
// tongue at its tip clicks behind the last post. To take the panel out, press the tongue and
// pull the bar by its head.
//
// Printed flat. No support. The tongue bends in the bed plane, along the layers.
include <params.scad>
use <helpers.scad>

panel_lock();

panel_lock_length = panel_pocket[0] + 2 * panel_rim + 6;
tongue = panel_lock_tongue;
lock_hook = 1.0;

module panel_lock() {
    w = panel_lock[0];
    t = panel_lock[1];
    // Bar, from the tip (x = 0) to the head.
    difference() {
        translate([0, 0, 0]) cube([panel_lock_length, w, t]);
        // The slit that frees the tongue.
        translate([-1, tongue[1], -1]) cube([tongue[0] + 1, 0.8, t + 2]);
    }
    // Hook on the tongue, sticking out sideways (-y), with a lead-in at the tip.
    translate([0, 0, 0]) linear_extrude(height = t) polygon([[0.5, 0], [2.5, -lock_hook], [4, -lock_hook], [4, 0]]);
    // Head: stops the bar against the first post, and gives a grip.
    translate([panel_lock_length - 0.01, -2, 0]) cube([5, w + 4, t + 2]);
}

module panel_lock_in_place() {
    // Tip at the left post, bar along +X over the lower edge of the panel.
    roof_slope_frame(roof_tilt, ridge_y, ridge_z, true)
        translate([-panel_x - panel_rim - 3 - 0.5 - 0, panel_end - 2.5, roof_thickness + panel_pocket_depth + fit_slide])
            panel_lock();
}

panel_x = panel_pocket[0] / 2;
