// The word list and the letter data: every word the game accepts, the value of each letter,
// and the bag fresh tiles are drawn from. The list is common English words of 3 to 8 letters,
// written into this file, so the game needs no network and no other file.

/** Letter values, as printed on the tiles: common letters are cheap, rare ones are dear. */
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

/** The bag: each letter appears about as often as it does in English, vowels plentiful. */
export const LETTER_BAG =
  'eeeeeeeeeeeeaaaaaaaaaiiiiiiiiioooooooonnnnnnrrrrrrttttttllllssssuuuuddddggg' +
  'bbccmmppffhhvvwwyykjxqz';

export const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

const WORDS_3 = `act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box boy bus but buy
cab can cap car cat cod cog con cop cow coy cry cub cue cup cut dab dam day den dew
did die dig dim dip doc dog dot dry dub due dug ear eat eel egg ego elf elk elm end
era eve eye fan far fat fed fee few fig fin fir fit fix flu fly fog for fox fry fun
fur gag gal gap gas gem get gig gin got gum gun gut guy gym ham has hat hay hen her
hey hid him hip his hit hog hop hot how hub hue hug hum hut ice ill ink inn ion its
jam jar jaw jet job jog joy jug keg ken key kid kin kit lab lad lag lap law lay leg
let lid lie lip lit log lot low mad man map mat may men met mix mob mom mop mud mug
nap net new nil nod nor not now nut oak oar oat odd off oil old one opt ore our out
owl own pad pal pan par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply
pod pop pot pro pry pub pud pug pun pup pus put rag ram ran rap rat raw ray red ref
rib rid rig rim rip rob rod roe rot row rub rug rum run rut rye sad sag sal sap sat
saw say sea see sew shy sin sip sir sis sit six ski sky sly sob sod son sop sow soy
spa spy sty sub sue sum sun sup tab tad tag tan tap tar tat tax tea ten the tic tie
tin tip toe tog tom ton too top tot tow toy try tub tug two urn use van vat vet via
vie vow war was wax way web wed wee wet who why wig win wit wok won yak yam yap yaw
yen yep yes yet you zip zoo`;

const WORDS_4 = `able acid aged also area army away baby back bake bald ball band bank bare bark barn
base bath bead beak beam bean bear beat beef been beer bell belt bend bent best bike
bill bird bite blow blue blur boat body boil bold bolt bomb bond bone book boom boot
bore born boss both bowl bulk bull bump burn bury bush busy butt buzz cage cake calm
came camp cane cape card care carp cart case cash cast cave cell cent chap char chat
chef chew chin chip chop cite city clad clam clan clap claw clay club clue coal coat
code coil coin cold colt comb come cone cook cool cope copy cord core corn cost cozy
crab crew crib crop crow cube cult cure curl cute dale dame damp dare dark darn dart
dash data date dawn daze dead deaf deal dean dear debt deck deed deem deep deer deft
deny desk dial dice died diet dime dine ding dirt dish disk dive dock does doll dome
done doom door dose dot dove down doze drag draw drew drip drop drum dual duck duct
dude duet dull dumb dump dune dusk dust duty each earn ears ease east easy echo edge
edit else emit epic even ever evil exam exit face fact fade fail fair fake fall fame
fare farm fast fate fear feat feed feel feet fell felt fern fest feud file fill film
find fine fire firm fish fist fizz flag flat flaw flea fled flee flex flip flow foam
foil fold folk fond food fool foot ford fork form fort foul four free frog from fuel
full fund funk furl fuse fuss gain gala game gap gasp gate gave gaze gear germ gift
gild girl give glad glam glow glue goal goat goes gold golf gone good gore grab gram
gray grid grin grip grit grow grub gulf gull gulp gust hail hair half hall halt hand
hang hard harm harp hash haste hate haul have hawk haze head heal heap hear heat heel
held hell helm help herb herd here hero hers hide high hike hill hint hire hiss hive
hold hole holy home hone hood hoof hook hope horn hose host hour howl huge hull hunt
hurt hush hut icon idea idle idol inch info into iron isle item ivory jazz jeans jerk
jest jets join joke jolt jump junk jury just keen keep kept kick kids kill kind king
kiss kite kiwi knee knew knit knot know labs lace lack lady laid lake lamb lame lamp
land lane lard lark lash last late lava lawn laws lazy lead leaf leak lean leap left
lend lens lent less liar lice lick life lift like limb lime line link lion list live
load loaf loan lock loft lone long look loom loop loot lord lose loss lost lots loud
love luck lull lump lung lure lush lust lute made mage maid mail main make male mall
malt mane many mare mark mash mask mass mast mate math maze mead meal mean meat meek
meet melt memo mend menu mere mesh mess meta mice mild mile milk mill mind mine mint
mire miss mist mite mitt mix moan moat mock mode mold mole monk mono mood moon moor
moose more moss most moth move much muff mule muse mush must mute myth nail name nape
navy near neat neck need nest nets news next nice nick nine node none noon norm nose
note noun null numb nuts oaks oath oats obey odds often oils okay omen omit once ones
only onto open opera oral oven over owed owes owls pace pack pact page paid pail pain
pair pale palm pane pang park part pass past path pave pawn peak pear peas peck peek
peel peep peer pelt pence pens people perch perk perm pest pets pick pier pies pike
pile pill pilot pine ping pink pins pint pipe pitch pity place plain plan plane plant
plate play plea plot plow ploy plug plum plus poem poet point poke pole poll pond pool
poor pope pore pork port pose post pour pout pray prey price pride prime print prior
prism prize probe prod prom prone proof prop prose proud prove prowl pub puck pull
pulp pulse pump punch pupil pure purge purse push putt quack quail quake quart quay
queen query quest queue quick quid quiet quilt quip quit quiz quota quote race rack
radar radio raid rail rain raise rake rally ramp ranch range rank rant rape rapid rare
rash rasp rate rats rave rays reach read ready real realm reap rear rebel recap recipe
record reed reef reel refer regal region reign rein relax relay relic rely remain remake
remedy remind remote remove render renew rent repair repel reply report rest resume
retain retire return reveal review rhyme rice rich ride ridge rifle right rigid rigor
rile rim rind ring rinse riot ripe rise risk rite rival river road roam roar roast robe
rock rocket rogue role roll roof rook room root rope rose rosy rough round route rove
royal rude ruin rule rumble rump rung rural rush rust ruth sack sacred safe saga sage
said sail saint sake salad sale salt same sand sane sang sank sash sauce save scale
scan scar scare scene scent scheme school scoop scope score scorn scout scowl scrap
scream screen screw script scrub sculpt seal search season seat second secret section
security seed seek seem seen seep seer self sell send sense sent series serve sets
settle seven sever shade shaft shake shall shame shape share shark sharp shave shear
shed sheep sheet shelf shell shield shift shine ship shirt shock shoe shop shore short
shot shout show shred shrewd shriek shrill shrimp shrine shrink shrub shrug shuffle shun
shut sick side sigh sight sign silk silly silo silt silver similar simple since sing
sink sire site sits size skew skid skill skin skip skirt slab slam slant slap slash
slate slave sled sleek sleep sleet slice slick slide slight slim sling slink slip slit
slog slope slot slow slug slum slung slurp slush smack small smart smash smear smell
smelt smile smirk smoke smooth smudge smug snack snag snail snake snap snare snarl
snatch sneak sneer sneeze sniff snip snipe snob snoop snore snort snout snow snug soak
soap soar sober soccer sock soda sofa soft soggy soil solar sold sole solid solo solve
some song soon soot soothe sore sort soul sound soup sour source south space spade span
spare spark spasm spawn speak spear special species speck speech speed spell spend spent
spice spill spin spine spiral spirit spite splash split spoil spoke sponge spool spoon
sport spot sprain sprawl spray spread spree sprig spring sprint sprout spruce sprung spry
spy squad squall squat squeak squeal squeeze squid squint squirm squirt stab stable stack
staff stage stain stair stake stale stalk stall stamp stand staple star stare stark
start state station stay steady steak steal steam steed steel steep steer stem step
stern stew stick stiff still sting stink stint stir stitch stock stomach stone stood
stool stoop stop store storm story stove straight strain strand strap straw stray streak
stream street stress stretch strict stride strife strike string strip strive stroke stroll
strong struggle strum strut stub stuck student studio study stuff stumble stump stun stunt
sturdy style suave suffer sugar suggest suit sulk sum sung sunk super supper supple supply
support suppose supreme sure surf surge surly survey survive suspect sustain swagger
swallow swamp swan swap swarm swat sway swear sweat sweep sweet swell swept swift swim
swing swipe swirl switch swivel swollen swoon swoop sword swore sworn swung symbol symptom
syrup system table tack tactic tail taint take tale talent talk tall tame tang tank
tape target tarn tart task taste taught taunt taxi teach team tear tease tech teem
teen tell temper temple tempt tenant tend tense tent term test text than thank that
thaw theft their them theme then theory therapy there these they thick thief thigh thin
thing think third thirst thistle thorn thorough those though thought thread threat three
threw thrift thrill thrive throat throb throne throng through throw thrust thud thumb
thump thus thyme tick ticket tide tidy tier tiger tight tile till tilt timber time tinge
tiny tire tissue titan tithe title toad toast today toddle toffee tofu togs toil token
told toll tomb tome tone tong took tool tooth topic topple tops torch tore torn torque
torrent toss total tote touch tough tour tout towel tower town toxic trace track trade
trail train trait tramp trap trash travel tray tread treat tree trek tremble trench trend
trial tribe trick tried tries trifle trim trio trip trite trod troll troop trot trouble
trout trove trowel troy truce truck true truly trump trunk trust truth tub tube tuck
tuft tug tuition tulip tulle tumble tuna tune tunic tunnel turban turbid turbulent turf
turk turmeric turmoil turn turret turtle tush tusk tutor twang tweak tweed tween tweet
tweezers twelfth twelve twenty twice twiddle twig twilight twin twine twinkle twins twirl
twist twit type types typical tyrant`;

const WORDS_5 = `about above abuse actor acute admit adopt adore adult advice advise affair afraid
after again agent agree ahead alarm album alert algae alias alien align alike alive
alley allow alloy alone aloud alpha also altar alter amaze amber amend ample amuse
angel anger angle angry ankle answer antique anxious apart appeal appear apple apply
april apron arch arena argue arise armor army around arrest arrive arrow artist ashen
aside asleep aspect assess asset assign assist assume athlete atlas atom attach attack
attempt attend attract audio audit august aunt author auto autumn average avoid awake
award aware awful awoke bacon badge bagel bail bait bake baker balance bale balk ball
ballot bamboo banana bandage bandit bank banner bare barge bark barley barn barrel
barrier base bash basic basil basin basis bask batch bath bathe batter battle beach
bead beak beam beard beast beat beauty beaver became because beckon become beefy before
began begin behalf behave behind beige being belief bell belly below belt bench bend
benefit bent berry berth beside best betray better between beware beyond bible bicycle
bid bigot bike bile bill billion billy bind binge bingo biology birch bird birth bishop
bison bite bitter black blade blame blank blast blaze bleach bleak bleat bleed blend
bless blew blight blind blink bliss blister blob block blonde blood bloom blossom blot
blow blue bluff blunt blur blush board boast boat body bogus boil bold bolt bomb bond
bone bonus bony book boom boon boost boot booze border bore born borrow bosom boss
botch both bother bottle bottom bounce bound bowl boxer boxing brace braid brain brake
branch brand brave bread break breast breath breeze bribe brick bride brief bright
brim bring brisk broad broil broke bronze brood brook broom broth brown bruise brush
brutal bubble buck bucket buddy budge buffet bug build bulb bulk bull bullet bump bunch
bundle bunk burden bureau burger burglar burial buried burlap burn burst bury bus busby
bush bushel business busily busk bust busy but butane butch butler butt butter button
buxom buy buyer buzz byline byword`;

const WORDS_LONG = `planet rocket silver golden copper marble velvet cotton wooden iron bronze crystal
garden meadow forest jungle desert island ocean river stream bridge castle tower temple
market school church museum theater library bakery butcher tailor barber farmer hunter
winter summer autumn spring morning evening sunset sunrise thunder lightning rainbow storm
cloudy sunny windy rainy snowy frosty misty shadow sunlight moonlight starlight twilight
purple orange yellow scarlet crimson violet indigo turquoise magenta lavender emerald
guitar trumpet violin cello banjo harmonica trombone clarinet saxophone accordion piano
giraffe elephant kangaroo penguin dolphin octopus butterfly dragonfly ladybug firefly
crocodile alligator hedgehog porcupine armadillo chameleon flamingo peacock sparrow falcon
journey adventure treasure mystery secret whisper echo riddle puzzle magic wonder dream
sleep dreamer nightmare pillow blanket curtain window mirror candle lantern shadow ghost`;


// The full dictionary: a Set for lookup, plus every prefix of every word, so the game can
// tell a half-spelled word that can still grow from one that never will.
export const WORDS = new Set();
export const PREFIXES = new Set();
for (const text of [WORDS_3, WORDS_4, WORDS_5, WORDS_LONG]) {
  for (const word of text.split(/\s+/)) {
    if (word === '') continue;
    WORDS.add(word);
    for (let end = 1; end < word.length; end += 1) PREFIXES.add(word.slice(0, end));
  }
}

export function isWord(text) {
  return WORDS.has(text);
}

export function isPrefix(text) {
  return PREFIXES.has(text);
}
