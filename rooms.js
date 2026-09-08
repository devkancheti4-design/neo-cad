/* ═══════════════ NEO CAD · rooms ═══════════════
   Design rooms here. Each room is a list of catalogue units placed against the walls of an
   open stage (no walls are drawn — the customer orbits freely). Units keep their real
   catalogue construction; the engine builds them from the same panels the factory cuts.

   A unit:
     type   — engine unit type: wardrobe | sliding | overhead | tall | tv | crockery | dresser |
              bookshelf | shoe | kitchen
     style  — a catalogue style name, exactly as in the engine's gallery (e.g. "Walnut Classic"),
              or "/regex/" for a pattern
     fmt    — a catalogue format label (e.g. "2400 · 4 door + loft"); "/regex/" allowed
     wall   — back | left | right     off — offset along that wall in mm (0 = centre)
     label  — what the customer sees in the furniture list

   To see every style and format the engine knows, open the engine in embed mode and post
   {cmd:"catalogue"}; it answers with {event:"catalogue", types:[{id,label,styles,formats}]}.

   W, D  — the room's starting size in mm (customers can extend it with the blue dots).
   extend:false — fixed layouts (kitchens fill their walls).
   Rooms listed here are sent to the engine as definitions ({cmd:"room", def}); an entry with
   only an id and no `units` uses the engine's built-in room of that id. */
window.NEO_ROOMS = [
  {id:"master",   name:"Master Bedroom",         blurb:"Sliding glass wardrobe, floating dresser, TV wall.", W:4200, D:4000, units:[
    {type:"sliding",  style:"Smoked Glass · Black Profile", fmt:"3000 · slide + loft",              wall:"back",  off:0,   label:"Wardrobe"},
    {type:"dresser",  style:"White Handleless · Round LED", fmt:"1200 · floating · round mirror",   wall:"right", off:700, label:"Dressing unit"},
    {type:"tv",       style:"Fluted Walnut · Floating",     fmt:"1800 · floating · panel 2400",     wall:"left",  off:700, label:"TV unit"}]},
  {id:"guest",    name:"Guest Bedroom",          blurb:"Four-door walnut wardrobe with loft and a floating vanity.", W:3600, D:3600, units:[
    {type:"wardrobe", style:"Walnut Classic",               fmt:"2400 · 4 door + loft",             wall:"back",  off:0,   label:"Wardrobe"},
    {type:"dresser",  style:"Sage Matte · Arch",            fmt:"900 · floating · arch mirror",     wall:"right", off:600, label:"Dressing unit"}]},
  {id:"kids",     name:"Kids' Bedroom",          blurb:"Pastel wardrobe, open shelving, a compact vanity.", W:3600, D:3600, units:[
    {type:"wardrobe", style:"Powder Blue Pastel",           fmt:"1800 · 3 door",                    wall:"back",  off:-800,label:"Wardrobe"},
    {type:"bookshelf",style:"Ivory Slab",                   fmt:"900 × 2100",                       wall:"back",  off:800, label:"Open shelving"},
    {type:"dresser",  style:"Blush & Brass",                fmt:"900 · compact floating · rect",    wall:"right", off:600, label:"Study vanity"}]},
  {id:"walkin",   name:"Walk-in Wardrobe",       blurb:"Open oak wardrobe wall, shelving and a lit vanity.", W:3600, D:3200, units:[
    {type:"wardrobe", style:"Light Oak Scandi",             fmt:"Walk-in 3000 · open",              wall:"back",  off:0,   label:"Wardrobe wall"},
    {type:"bookshelf",style:"Nordic Oak",                   fmt:"1200 × 2100",                      wall:"left",  off:700, label:"Shelving"},
    {type:"dresser",  style:"Walnut Floating · Rect LED",   fmt:"1200 · floating · round mirror",   wall:"right", off:700, label:"Dressing unit"}]},
  {id:"kitchenL", name:"L-shape Kitchen",        blurb:"Sage base, oak wall units, oven tower and dishwasher.", W:4900, D:3600, extend:false, units:[
    {type:"kitchen",  style:"Sage & Oak",                   fmt:"L-shape 3600 + 3000 · oven tower", wall:"back",  off:0,   label:"Kitchen"}]},
  {id:"island",   name:"Island Kitchen",         blurb:"Handleless white L with a waterfall island.", W:4900, D:4400, extend:false, units:[
    {type:"kitchen",  style:"Handleless White Matte",       fmt:"L + island 3600 + 2400 · 1800",    wall:"back",  off:0,   label:"Kitchen"}]},
  {id:"galley",   name:"Parallel Kitchen",       blurb:"Charcoal and walnut galley with loft units.", W:3800, D:3600, extend:false, units:[
    {type:"kitchen",  style:"Charcoal & Walnut",            fmt:"Parallel 3600 + 3600 · loft",      wall:"back",  off:0,   label:"Kitchen"}]},
  {id:"ukitchen", name:"U-shape Kitchen",        blurb:"Macchiato and coffee U with oven tower and lofts.", W:4900, D:3600, extend:false, units:[
    {type:"kitchen",  style:"Macchiato & Coffee",           fmt:"U-shape 3600 + 3000 + 3000 · oven tower", wall:"back", off:0, label:"Kitchen"}]},
  {id:"mediawall",name:"Living Room · Media Wall",blurb:"Fluted walnut wall, smoked-glass towers, 75-inch screen.", W:4800, D:4000, units:[
    {type:"tv",       style:"Smoked Glass Towers · Walnut", fmt:"3000 · media wall · 75in",         wall:"back",  off:0,   label:"Media wall"}]},
  {id:"lounge",   name:"Living Room · Lounge",   blurb:"Floating console under a fluted panel, walnut shelving.", W:4200, D:4000, units:[
    {type:"tv",       style:"Fluted Walnut · Floating",     fmt:"2400 · floating · panel 2700",     wall:"back",  off:0,   label:"TV unit"},
    {type:"bookshelf",style:"Walnut Classic",               fmt:"900 × 2100",                       wall:"left",  off:800, label:"Shelving"}]},
  {id:"dining",   name:"Dining Room",            blurb:"Buffet with fluted-glass hutch and a sideboard.", W:4200, D:3600, units:[
    {type:"crockery", style:"Fluted Glass Hutch · Walnut",  fmt:"2100 · buffet + hutch 2400",       wall:"back",  off:0,   label:"Crockery unit"},
    {type:"crockery", style:"Sage & Oak Sideboard",         fmt:"1500 · sideboard + open shelves",  wall:"right", off:700, label:"Sideboard"}]},
  {id:"dressing", name:"Dressing Room",          blurb:"Dressing wall with towers and a smoked-glass wardrobe.", W:3600, D:3400, units:[
    {type:"dresser",  style:"Charcoal & Walnut Tower",      fmt:"2100 · dressing wall · towers both", wall:"back", off:0,  label:"Dressing wall"},
    {type:"wardrobe", style:"Smoked Glass · Black Profile", fmt:"2400 · 4 door",                    wall:"left",  off:600, label:"Wardrobe"}]},
  {id:"study",    name:"Home Office",            blurb:"Floating desk with shelves, tall cabinet, open shelving.", W:3600, D:3400, units:[
    {type:"tv",       style:"Handleless White Float",       fmt:"1800 · console only, no TV",       wall:"back",  off:0,   label:"Desk & shelves"},
    {type:"bookshelf",style:"Nordic Oak",                   fmt:"1200 × 2100",                      wall:"right", off:600, label:"Shelving"},
    {type:"tall",     style:"Light Oak Scandi",             fmt:"600 × 2100",                       wall:"left",  off:400, label:"Tall cabinet"}]},
  {id:"foyer",    name:"Foyer",                  blurb:"Shoe cabinet, loft above and a tall walnut cupboard.", W:3000, D:2600, units:[
    {type:"shoe",     style:"Walnut Classic",               fmt:"1200 × 900",                       wall:"back",  off:-600,label:"Shoe cabinet"},
    {type:"overhead", style:"Walnut Classic",               fmt:"1200 · 2 door",                    wall:"back",  off:-600,label:"Loft"},
    {type:"tall",     style:"Walnut Classic",               fmt:"600 × 2100",                       wall:"back",  off:800, label:"Tall cupboard"}]},
  {id:"bar",      name:"Home Bar & Lounge",      blurb:"Gloss bar wall with glass display and a marble TV wall.", W:4200, D:3600, units:[
    {type:"crockery", style:"Gloss White Bar Unit",         fmt:"2400 · bar & crockery wall",       wall:"back",  off:0,   label:"Bar unit"},
    {type:"tv",       style:"Marble Wall · Gloss Black",    fmt:"1800 · floating · panel 2400",     wall:"left",  off:700, label:"TV unit"}]}
];

/* the finishes offered to the customer — ids are engine finish ids (see NEO_FINISHES in the engine) */
window.NEO_FINISH_LIST = [
  {id:"walnut",name:"Walnut",hex:"#6E4E35"},{id:"oak",name:"Light Oak",hex:"#D9BE97"},{id:"sage",name:"Sage Matte",hex:"#8E9C86"},
  {id:"charcoal",name:"Charcoal Matte",hex:"#3B3D40"},{id:"gloss",name:"Gloss White",hex:"#F4F3EF"},{id:"white",name:"White Matte · handleless",hex:"#EDEBE4"},
  {id:"glass",name:"Fluted Glass · Black",hex:"#2a2a2e"}
];
