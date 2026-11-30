// Roof: flat plate with a pocket for the solar panel. It is screwed onto the lid rails.
// The screw heads and the cable hole hide under the panel, which is glued in with silicone.
// Printed flat, pocket up. No support needed.
include <params.scad>
use <helpers.scad>

roof();

module roof() {
    pocket_floor = roof_thickness - panel_pocket_depth;
    difference() {
        linear_extrude(height = roof_thickness) rounded_rect(roof_size, roof_corner_radius);
        translate([0, 0, pocket_floor]) linear_extrude(height = panel_pocket_depth + 1)
            rounded_rect(panel_pocket, 1);
        for (position = roof_screw_positions)
            translate([position[0], position[1], pocket_floor])
                m3_countersunk_hole(pocket_floor + 1, m3_clearance_d, m3_countersink_d);
        translate([roof_cable_hole[0], roof_cable_hole[1], -1])
            cylinder(d = roof_cable_hole_d, h = roof_thickness + 2);
    }
}
