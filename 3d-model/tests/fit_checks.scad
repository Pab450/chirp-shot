// Fit checks: real-world constraints on the parameters in src/params.scad.
// Run it with scripts/test.sh. Every failed assert prints "ERROR: Assertion ... failed".
// The last line echoes FIT_CHECKS_PASSED only when every assert above it passed.
include <../src/params.scad>

epsilon = 1e-6;

// ---------------------------------------------------------------- helpers
function box_min(item) = item[1];
function box_max(item) = item[1] + item[2];
// Components rest on the floor: clearance applies to the sides and the top only.
function inside_with_clearance(item, low, high, clearance) =
    let (floor_contact = [clearance, clearance, 0])
    min([for (axis = [0 : 2]) box_min(item)[axis] - (low[axis] + floor_contact[axis])]) >= -epsilon
    && min([for (axis = [0 : 2]) (high[axis] - clearance) - box_max(item)[axis]]) >= -epsilon;
function overlap_1d(a_low, a_high, b_low, b_high) = a_low < b_high && b_low < a_high;
function overlaps(a, b) =
    overlap_1d(box_min(a)[0], box_max(a)[0], box_min(b)[0], box_max(b)[0])
    && overlap_1d(box_min(a)[1], box_max(a)[1], box_min(b)[1], box_max(b)[1])
    && overlap_1d(box_min(a)[2], box_max(a)[2], box_min(b)[2], box_max(b)[2]);
function footprints_overlap(a, b) =
    overlap_1d(box_min(a)[0], box_max(a)[0], box_min(b)[0], box_max(b)[0])
    && overlap_1d(box_min(a)[1], box_max(a)[1], box_min(b)[1], box_max(b)[1]);
// Distance from a 2D point to a component footprint (0 when the point is inside).
function distance_to_footprint(point, item) =
    norm([max(box_min(item)[0] - point[0], 0, point[0] - box_max(item)[0]),
          max(box_min(item)[1] - point[1], 0, point[1] - box_max(item)[1])]);
function within(value, low, high) = value >= low - epsilon && value <= high + epsilon;
function inside_rect(point, low, high) = within(point[0], low[0], high[0]) && within(point[1], low[1], high[1]);

battery = components[0];
esp32cam = components[1];
tp4056 = components[3];
pir = components[5];

// ------------------------------------------- primary design constraints (checked first)
assert(within(roof_tilt, 25, 35), str("roof tilt ", roof_tilt, " is outside 25 to 35 degrees"));

// ------------------------------------------------------------ wall thickness
assert(box_wall >= min_wall, str("box wall ", box_wall, " mm is under ", min_wall, " mm"));
assert(box_floor >= min_wall, str("box floor ", box_floor, " mm is under ", min_wall, " mm"));
assert(house_wall >= min_wall, str("house wall ", house_wall, " mm is under ", min_wall, " mm"));
assert(lid_thickness - gasket_groove_depth >= min_wall, "lid is thinner than min_wall above the gasket groove");
assert(lid_thickness + lid_boss_height - lid_pilot_depth >= 2, "lid screw holes break through the top of the bosses");
assert(roof_thickness - panel_pocket_depth >= min_wall, "roof is thinner than min_wall under the solar panel");
assert(tray_floor - deck_groove_depth >= min_wall, "seed tray floor is thinner than min_wall under the deck grooves");
assert(tray_rim_wall >= min_wall, "seed tray rims are thinner than min_wall");
assert(box_wall + window_boss_depth - window_recess_depth >= min_wall, "front wall is too thin behind the pane recess");
assert(box_screw_seat >= min_wall, "base is too thin under the box screw heads");
assert(base_height + box_pad_height - cable_groove_depth >= min_wall, "cable groove leaves the base too thin");

// --------------------------------------------- components fit inside the box
for (component = components)
    assert(inside_with_clearance(component, box_inner_min, box_inner_max, fit_clearance),
           str(component[0], " does not fit inside the box with ", fit_clearance, " mm clearance"));
for (i = [0 : len(components) - 1], j = [0 : len(components) - 1])
    if (i < j)
        assert(!overlaps(components[i], components[j]),
               str(components[i][0], " overlaps ", components[j][0]));

// -------------------------------------------- battery at the bottom (low centre of gravity)
for (component = components) {
    assert(box_min(component)[2] >= box_min(battery)[2] - epsilon, str(component[0], " sits lower than the battery"));
    if (component[0] != battery[0] && footprints_overlap(component, battery))
        assert(box_min(component)[2] >= box_max(battery)[2] - epsilon, str(component[0], " is under the battery"));
}

// ------------------------------------------------------------- camera window
camera_wall_depth = box_wall + window_boss_depth - window_recess_depth + fit_clearance;
camera_needed_opening = camera_lens_d + 2 * camera_wall_depth * tan(camera_fov / 2);
assert(window_opening >= camera_needed_opening,
       str("window opening ", window_opening, " mm crops the camera view, needs ", camera_needed_opening, " mm"));
assert(window_opening + 2 <= min(window_pane_size[0], window_pane_size[1]), "pane is too small to rest on the window lip");
assert(window_pocket >= window_pane_size[0] && window_pocket_height >= window_pane_size[1], "pane does not fit its recess");
// The boss has a 45 degree underside: it must stay above the bottom of the box.
assert(window_boss_bottom - window_boss_depth >= 0, "camera boss goes below the box");
assert(window_boss_top <= box_outer[2], "camera boss sticks out above the box");

// -------------------------------------------------- PIR dome, on the perch side
pir_hole_radius = pir_hole_d / 2;
pir_porthole_outer_r = pir_hole_radius + house_wall * tan(pir_porthole_cone) + porthole_frame_width;
assert(abs(pir_x - camera_x) - pir_porthole_outer_r >= window_boss_width / 2 + window_frame_width + 1,
       "PIR window touches the camera window frame");
assert(abs(pir_x) + pir_hole_radius <= box_inner[0] / 2, "PIR hole is outside the front wall");
assert(abs(pir_x) + pir_porthole_outer_r <= house_width / 2 - corner_board_width,
       "PIR window touches the corner board of the house");
assert(pir_z_local - pir_hole_radius >= box_floor && pir_z_local + pir_hole_radius <= box_outer[2] - 1,
       "PIR hole is outside the front wall height");

// ------------------------------------------------------------- USB-C access
post_y_low = box_post_centre_y - box_post_size / 2;
assert(within(usb_hole_y, box_min(tp4056)[1], box_max(tp4056)[1])
       && within(usb_hole_z, box_min(tp4056)[2], box_max(tp4056)[2]), "USB hole is not in front of the TP4056 port");
assert(usb_hole_y + usb_plug_flange_d / 2 < post_y_low && usb_hole_y - usb_plug_flange_d / 2 > -post_y_low,
       "USB plug flange hits a box post");
assert(usb_hole_z + usb_plug_flange_d / 2 <= box_outer[2] && usb_hole_z - usb_hole_size[1] / 2 >= box_floor,
       "USB hole is outside the wall");
assert(usb_plug_flange_d >= max(usb_hole_size) + 2 * 2, "USB plug flange does not cover the hole");
assert(usb_porthole_d >= usb_plug_flange_d + 2, "USB plug does not pass through the round window of the house");
assert(usb_plug_knob_length >= house_width / 2 - house_inner_x + usb_plug_knob_protrusion,
       "USB plug knob does not reach out of the house");

// ------------------------------------------------------- cable exit at the bottom
cable_hole = [cable_hole_x, cable_hole_y];
assert(abs(cable_hole_x) + cable_hole_d / 2 <= box_inner[0] / 2
       && abs(cable_hole_y) + cable_hole_d / 2 <= box_inner[1] / 2, "cable hole is not under the box interior");
for (component = components)
    if (box_min(component)[2] - box_floor < 1)
        assert(distance_to_footprint(cable_hole, component) >= cable_hole_d / 2 + 1,
               str("cable hole is blocked by ", component[0]));
assert(cable_groove_width > cable_hole_d, "cable groove is narrower than the cable hole");

// ------------------------------------------------------------- lid
assert(gasket_groove_width <= box_wall - 1, "gasket groove is wider than the wall it seals");
// Screw lengths from the README: M3 x 50 through the pad and the box into the lid,
// M3 x 12 through the base into the house bosses.
lid_screw_bite = lid_screw_length - box_screw_seat - box_outer[2];
assert(lid_screw_bite >= 6 && lid_screw_bite <= lid_pilot_depth - 0.5,
       str("lid screws bite ", lid_screw_bite, " mm into the lid, must be 6 to ", lid_pilot_depth - 0.5));

// ------------------------------------------------- house hides and clears the box
assert(house_inner_x - box_footprint_x / 2 >= 1, "box posts touch the gable walls of the house");
assert(house_inner_back_y - (box_outer[1] / 2 + house_slide) >= 1, "house cannot slide over the box: back wall too close");
assert(house_slide >= window_boss_depth + 0.5, "house slide is too short to clear the camera boss");
for (y = [-box_outer[1] / 2, box_outer[1] / 2])
    assert(roof_under_z(y) - box_top_z >= 2, str("roof touches the box lid at y = ", y));
// Gussets above the box in plan (the house slides back by house_slide when it goes on)
// must stay above the lid.
for (point = roof_screw_points) {
    gusset_y_range = [point[1] - gusset_width / 2 - house_slide, point[1] + gusset_width / 2];
    // The gusset underside is a 45 degree slope down to the wall: check it above the lid edge.
    gusset_drop_at_lid = gusset_height
        + min(gusset_depth, max(0, box_footprint_x / 2 - (house_inner_x - gusset_depth)));
    gusset_lowest_z = min(roof_under_z(gusset_y_range[0]), roof_under_z(gusset_y_range[1])) - gusset_drop_at_lid;
    if (overlap_1d(gusset_y_range[0], gusset_y_range[1], -box_outer[1] / 2, box_outer[1] / 2))
        assert(gusset_lowest_z - box_top_z >= 2, str("roof gusset at y = ", point[1], " hits the box lid"));
}
for (point = roof_screw_points)
    assert(within(point[1], house_inner_front_y + gusset_width / 2, house_inner_back_y - gusset_width / 2),
           str("roof screw at y = ", point[1], " is outside the house"));
assert(abs(roof_screw_x - (house_inner_x - gusset_depth / 2)) < 1, "roof screws are not in the middle of the gussets");
gusset_normal_thickness = (gusset_height + gusset_depth / 2) * cos(roof_tilt);   // at the screw
assert(gusset_normal_thickness >= gusset_screw_seat + 2, "roof gussets are too thin for the screw seat");
roof_screw_bite = roof_screw_length - gusset_screw_seat;
assert(roof_screw_bite >= min_screw_bite && roof_screw_bite <= roof_pilot_depth - 0.5,
       str("roof screws bite ", roof_screw_bite, " mm into the roof, must be ", min_screw_bite, " to ", roof_pilot_depth - 0.5));
assert(house_screw_boss_height > house_pilot_depth, "house screw holes break through the bosses");
house_screw_bite = house_screw_length - box_screw_seat;
assert(house_screw_bite >= 6 && house_screw_bite <= house_pilot_depth - 0.5,
       str("house screws bite ", house_screw_bite, " mm into the house, must be 6 to ", house_pilot_depth - 0.5));
// The house drain goes through the base inside the house, clear of the box pad and the screws.
assert(house_drain[1] - house_drain_d / 2 > box_pad_size[1] / 2 && house_drain[1] + house_drain_d / 2 < house_inner_back_y
       && abs(house_drain[0]) + house_drain_d / 2 < house_inner_x, "house drain is not inside the house, behind the box pad");
for (centre = house_screw_boss_centres)
    assert(norm(house_drain - centre) >= house_screw_boss_d / 2 + house_drain_d / 2 + 1, "house drain hits a house screw boss");

// --------------------------------------------------------------------- roof
roof_overhang = [
    ["front", roof_front_overhang],
    ["back", roof_back_eave_y - house_back_y],
    ["sides", roof_width / 2 - house_width / 2]
];
assert(roof_tilt <= max_overhang, "roof joint overhangs more than the printer can bridge");
for (side = roof_overhang)
    assert(side[1] >= 20, str("roof overhang ", side[1], " mm is under 20 mm (", side[0], ")"));
// The back slope descends towards +Y: the panel faces the back of the feeder (south).
assert(roof_under_z(ridge_y + 10) < roof_ridge_z, "back slope does not face the back");
assert(panel_pocket[0] >= solar_panel_size[0] && panel_pocket[1] >= solar_panel_size[1], "solar panel does not fit its pocket");
assert(roof_width - panel_pocket[0] >= 2 * min_wall, "roof does not cover the solar panel");
assert(panel_eave_margin >= min_wall, "roof border under the solar panel is too thin");
// The drip groove stays in the overhang, outside the panel pocket, and leaves the roof thick enough.
assert(drip_groove_from_eave + drip_groove[0] <= panel_eave_margin, "eave drip groove runs under the solar panel pocket");
assert(drip_groove_from_eave + drip_groove[0] < min(roof_front_overhang, roof_back_eave_y - house_back_y),
       "eave drip groove is above the house wall, not in the overhang");
assert(roof_thickness - drip_groove[1] >= min_wall, "eave drip groove leaves the roof too thin");
assert(panel_pocket_depth < solar_panel_size[2], "solar panel must stand proud of its pocket so rain runs off");
fin_back_v = ridge_fin_thickness / 2 / cos(roof_tilt) - roof_thickness * tan(roof_tilt);   // fin back face, along the top
assert(panel_ridge_margin - fin_back_v >= 3, "solar panel pocket runs into the ridge board");
assert(roof_thickness - panel_pocket_depth - roof_pilot_depth >= 1, "roof screw holes break through under the panel");
roof_cable_v = (roof_cable_hole[1] - ridge_y) / cos(roof_tilt);
assert(abs(roof_cable_hole[0]) + roof_cable_hole_d / 2 <= panel_pocket[0] / 2
       && within(roof_cable_v, panel_ridge_margin + roof_cable_hole_d / 2, panel_ridge_margin + panel_pocket[1] - roof_cable_hole_d / 2),
       "roof cable hole is not under the panel");
assert(roof_cable_hole[1] - roof_cable_hole_d / 2 > box_outer[1] / 2
       && roof_cable_hole[1] + roof_cable_hole_d / 2 < house_inner_back_y
       && abs(roof_cable_hole[0]) + roof_cable_hole_d / 2 < house_inner_x,
       "roof cable hole must be inside the house, behind the box");
assert(roof_under_z(roof_back_eave_y) > base_height + 10, "roof back edge is too low");
// The ends of the ridge board are cut at 45 degrees over its full height.
assert(hang_hole_x + hang_hole_d / 2 + 3 <= ridge_fin_length_x / 2 - ridge_fin_height,
       "hanging hole is too close to the end of the ridge board");
assert(hang_hole_below_top - hang_hole_d / 2 * sqrt(2) >= 2, "hanging hole is too close to the top of the ridge board");
assert(ridge_fin_height - hang_hole_below_top - hang_hole_d / 2 >= 3, "hanging hole is too close to the roof");

// The chimney stands on the front slope, clear of the ridge board, the eave and the rake.
chimney_half = chimney_size / 2 + [chimney_cap[0], chimney_cap[0]];
assert(chimney_y + chimney_size[1] / 2 <= ridge_y - ridge_fin_thickness / 2 - 2, "chimney touches the ridge board");
assert(chimney_y - chimney_half[1] >= roof_front_eave_y + 10, "chimney is too close to the front eave");
assert(abs(chimney_x) + chimney_half[0] <= roof_width / 2 - 10, "chimney is too close to the rake");
assert(chimney_top_z - chimney_cap[1] - chimney_cap[0] > roof_top_apex_z - (ridge_y - chimney_y - chimney_half[1]) * tan(roof_tilt) + 5,
       "chimney is too short: its cap sits on the roof");
assert(chimney_flue[1] < chimney_cap[1] + 5, "chimney flue is deeper than the chimney top");

// ----------------------------------------------------------- camera and perch
assert(within(camera_to_perch, 150, 200), str("camera to perch is ", camera_to_perch, " mm, must be 150 to 200 mm"));
assert(abs(perch_z - camera_z) < epsilon && abs(camera_x) < epsilon, "perch is not on the camera axis");
assert(perch_y + perch_d / 2 < tray_front_y, "perch bar hits the front of the seed tray");
assert(tray_rim_top_z < camera_z - camera_lens_d / 2, "tray rims block the camera view of the perch");
assert(tray_rim_top_z - tray_floor >= 8, "tray rims are too low to hold seeds");
assert(perch_bottom_z > tray_rim_top_z, "perch arms rest lower than the rims");
// The front eave must stay out of the camera view.
eave_distance = camera_y - roof_front_eave_y;
assert(roof_under_z(roof_front_eave_y) - camera_z > eave_distance * tan(camera_fov / 2),
       "front eave is in the camera view");
assert(perch_arm_height <= perch_d, "perch arms are thicker than the bar");

// ------------------------------------------------------------- fixing points
assert(len(fixing_points) == 2, "the feeder needs two fixing points so it does not turn in the wind");
assert(norm(fixing_points[0] - fixing_points[1]) >= 60, "fixing points are too close to stop the feeder turning");
for (point = fixing_points)
    assert(inside_rect(point, seed_min + [zip_slot_size[0], zip_slot_offset + zip_slot_size[1]],
                       seed_max - [zip_slot_size[0], zip_slot_offset + zip_slot_size[1]])
           && point[1] < tray_notch_min[1] - zip_slot_offset - zip_slot_size[1],
           str("fixing point ", point, " is not inside the seed area"));
assert(len(drain_hole_positions) >= 10, "seed tray has too few drain holes");

// ------------------------------------------------ seed tray hooks under the base
for (tab = tray_tab_positions)
    for (centre = box_post_centres)
        assert(abs(tab[0]) + tray_tab_size[0] / 2 + m3_head_d / 2 + 1 < abs(centre[0]) || centre[1] > 0,
               "seed tray tab hits a box screw");
assert(tray_wrap > base_ledge + tray_rim_wall, "seed tray does not wrap the front corners of the house");

// ------------------------------------------------------------ fits the print bed
for (part = part_sizes) {
    assert(part[1][0] <= bed_size[0] - 2 * bed_margin && part[1][1] <= bed_size[1] - 2 * bed_margin,
           str(part[0], " (", part[1][0], " x ", part[1][1], " mm) does not fit the print bed"));
    assert(part[1][2] <= printer_max_height, str(part[0], " is too tall for the printer"));
}

// Read by scripts/test.sh to check the exported STL files against the same limits.
echo(str("BED_LIMIT=", bed_size[0] - 2 * bed_margin, " ", bed_size[1] - 2 * bed_margin, " ", printer_max_height));
echo("FIT_CHECKS_PASSED");
