# 着せ替え・家具の追加イラスト

今回の６枚は、アプリの既存イラストを参考に、内蔵の画像生成ツールで透過PNGとして作成しました。配布用には透過を保ってWebPに変換しています。各イラストの元の指示文は英語です。

画面では [src/art.js](../src/art.js) と [style.css](../style.css) で必要な部分を切り出して重ねます。ボブ以外の髪型を選ぶと、服ごとに首の位置を調整して別の絵を重ねます。星のトロフィーの数字はアプリ内の記録から表示します。画像生成に学習記録は使っていません。

## [salon.webp](../assets/salon.webp)

ポニーテール、おだんご、みつあみ、ツインカール、さらさらロング、ショート

参照画像は [dolls.webp](../assets/dolls.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: illustration-story. Make ONE production sprite sheet of six interchangeable hairstyle portraits for the original Japanese picture-book dress-up game. Image 1 is the identity and illustration reference for the same original smiling schoolgirl, especially the FIRST doll. This sheet is for the character's head layer only. Draw six complete, freestanding HEAD ICONS, no neck, no clothing, no shoulders or frames, a clean transparent silhouette around each face and hair. All six are the VERY SAME girl as in the reference with EXACTLY the same round cheeks, large lively warm brown eyes, rosy blush, tiny open smile, eye spacing, childlike proportions, head turned slightly right with the viewer-left eye a little lower, slight tilt to viewer's left. Preserve her identity, age and expression. All six must match the face and be the same scale. Beautifully detailed, warm chestnut brown hair, golden highlights, airy watercolor gouache shading with delicate brown pencil linework and subtle paper grain like the original.
Landscape 3:2 canvas, strictly THREE COLUMNS x TWO ROWS, six separate heads centered on an invisible grid, faces centered at x=16.7%, 50%, 83.3%. Generous transparent space around each, do not touch adjacent cells. Each fits FULLY in a square, including every hair tip. Equal face sizes. Top row left to right: (1) cheerful warm chestnut high ponytail curving out to viewer left in a bouncy swoosh, gentle side bangs. (2) adorable twin round space buns high on both sides with wispy fringe and little curls in front of ears. (3) dark cocoa hair in two distinct low braided pigtails with plaits reaching to slightly below chin level, soft straight bangs. Bottom row left to right: (4) warm honey-brown big springy curly twin pigtails to the sides, tied with tiny peach bands. (5) shiny dark warm brown straight long smooth hair with blunt straight bangs across forehead, tidy pointed strands both sides just a little below chin level. (6) caramel short tousled pixie cut with side swept bangs, ears visible, short at the nape. Exactly the same face throughout. No extra accessories, hats, bows, ribbons or flowers; these will be added in the game. Fully transparent actual alpha background. No cut-off hair, guides, text, numbers, symbols, lettering, halos, stickers, white outlines, floating sparkles, or cast shadows.
```

</details>

## [dolls3.webp](../assets/dolls3.webp)

デニムつなぎ、さくらの着物、パン屋さん、貝がらドレス

参照画像は [dolls.webp](../assets/dolls.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: identity-preserve. Precision edit of the reference PNG sprite sheet of our original watercolor game character. Create a new WIDE horizontal transparent PNG sprite sheet in the exact same composition and aspect ratio 2.5:1. Change ONLY each outfit and matching shoes. Keep the four identical complete full-body dolls, exactly the same smiling face, exactly the same plain chestnut bob haircut and exact posture, head tilt, bare hair, hands, pose, anatomy, scale, proportions, feet and spacing. Four non-overlapping girls in one single row at 12.5%,37.5%,62.5%,87.5% of width. Each full body comfortably fits in its own quarter of the image, transparent gaps between skirts, same size, feet level. Do not add anything to the head or hair. Keep visible short neck and seated collar line just as reference. All outfits are playful age-appropriate children's clothing with charming accessories on the cloth. Expert soft watercolor, warm pencil outlines, tiny textile patterns and bespoke embroidered detailing, same colors & lighting quality.
Left to right:
1. Sky-blue denim bib overalls with a yellow star patch pocket and rolled cuffs, over a thin red and ivory Breton stripe puff-sleeved tee and red low-top sneakers with white soles. Hands at sides, no skirt on the overalls.
2. Elegant cherry blossom festival kimono-style flared knee-length dress with pale coral pink wrap front, little red and cream sakura petals drifting across it, short fluttering kimono sleeves, and rich raspberry obi sash with a golden flower clasp; ivory socks and pink shoes.
3. Soft buttercream baker's outfit with a cocoa brown gingham skirt, tiny croissant motif, a delicate ivory ruffled apron with two pockets, cinnamon bows on the front, cinnamon Mary Janes.
4. Bright turquoise sea-inspired party dress with shimmering scallop shapes, pale aqua and seafoam gauzy layered full skirt, tiny pale violet seashell appliqués, a pearl starfish at the waist, matching aqua shoes. Twirl as in reference.
Completely transparent background, no backdrop, no ground, no shadow behind the dolls, no text, no logos or borders. Show full hair, arms and both shoes in every column.
```

</details>

## [dolls4.webp](../assets/dolls4.webp)

レインコート、ねこトレーナー、りんごドレス、花びらドレス

参照画像は [dolls.webp](../assets/dolls.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: identity-preserve. A new clothing edition of this game sprite sheet. Use the reference as a precise template, making a very wide 2.5:1 aspect ratio transparent game sprite sheet. Preserve the 4 smiling happy full-body illustrated school age dolls, same recognizable face, plain warm brown bob without accessories, slightly tilted head, expression, neck position, hands and feet, light skin, body height and width, the same spacing and same pose. A single row of 4 non-touching full-length dolls in equal-width columns centered at x=12.5%,37.5%,62.5%,87.5%. Heads and feet perfectly level. Full shoes. All hair stays plain and unchanged. ONLY change their clothes and shoes, drawn with the same exquisite attention to fine detail and warm pencil outlines, luminous soft watercolor and gouache. Age-appropriate lovely and playful children's clothes for a storybook. From left to right:
1. Cheerful bright canary yellow raincoat buttoned up over a blue polka-dot skirt, sky blue rain boots with yellow trim. Hood down behind the back, nothing above the shoulders.
2. Playful kitten-themed lavender oversized sweatshirt with a cute large ivory kitten face illustration on the chest, a short pleated indigo skirt and full-length navy tights, plum sneakers.
3. Rich scarlet festive apple-red velvet puff-sleeved flared dress with a cream capelet over shoulders, gold piping, little embroidered apples, warm gold sash, white socks and red shoes. No hat or hood.
4. Magical tea-rose fairy party gown for a child, layered peach, lilac and pale pink petal-shaped knee-length skirt over cream petticoats, soft lilac short sleeves, tiny embroidered butterfly details and a large blush waist rose, pink ballet flats. No wings.
Put each whole doll on a true fully transparent background. Blank transparent space all around, leave a clear transparent gap between every piece, no crossing into the next column. No extra props. No ground, labels, text, borders, hats, objects in the hair or cast shadows.
```

</details>

## [lounge.webp](../assets/lounge.webp)

いちごベッド、お花のつくえ、貝がらソファ、森の本だな、バラの鏡台、花のたんす

参照画像は [furniture.webp](../assets/furniture.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: illustration-story. Image 1 is the STYLE REFERENCE, our original Japanese watercolor dollhouse game. Make one new SPRITE SHEET with SIX freestanding pieces of dollhouse bedroom furniture. Each piece by itself in a square cell on actual transparent background (alpha). WIDE 3:2 landscape canvas, a neat invisible grid of 3 columns x 2 rows. Centers x=16.7%, 50%, 83.3%, y=25% and 75%. Transparent gap on every side of every object, including feet, none cropped, not touching or overlapping. Nearly straight on, same gently elevated viewpoint, soft pastel watercolor paper grain, meticulous brown pencil outlines, delicate embroidery and floral details, believable scale, soft sunny daylight like reference. Each item should fill its cell as much as possible without getting cut off.
TOP LEFT: a charming single cottage bed in an angled side view, highest headboard at right, ivory-painted wooden bed frame with scalloped cutouts, pink striped pillow, fluffy strawberry-blossom coral quilt, little heart on headboard.
TOP MIDDLE: a little wooden writing desk (no chair) with mint green drawer, a small yellow reading lamp, open book and pot of colorful pencils on its top, detailed legs.
TOP RIGHT: a lovely lavender shell-shaped two-seater cushioned sofa with curved back, tiny gold feet, two cushions of which one is a yellow star.
BOTTOM LEFT: a freestanding cream and sage-green tall arched dollhouse bookcase full of colorful miniature picture books with plain pastel spines, one small potted vine trailing at its top.
BOTTOM MIDDLE: a vintage pink princess dressing vanity table, single oval standing mirror with icy blue reflection, pearl bead trim, small perfume bottles, fancy curved legs, no chair.
BOTTOM RIGHT: a low honey wood chest of drawers with round brass knobs, rattan drawers at bottom and a vase with three sunny tulips on top.
No people or animals, no floor, no grid lines, no background behind objects, no labels, no text including on books, no watermark, no halos, no shadows cast onto ground. True transparent PNG.
```

</details>

## [studio.webp](../assets/studio.webp)

お絵かきセット、レコード台、ねこのたな、金魚の水そう、ひみつのテント、ミニキッチン

参照画像は [furniture.webp](../assets/furniture.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: illustration-story. Image 1 is only our original watercolor dollhouse art style reference. Generate a single game furniture SPRITE SHEET featuring six lovely pieces for a playful child's art studio. Natural warm wooden details, soft pastel watercolor texture, sunny highlights, very delicate brown pencil outlines, same level of handcrafted detail as reference. Elevated slightly above front view like the reference. On one WIDE 3:2 truly transparent (alpha channel) canvas, a tidy invisible 3 column by 2 row grid. Each object isolated and fully visible in its own square cell centered in it. Transparent generous safety margin on all sides. Equally prominent, shown as large as the cell allows. No objects crossing cells or touching each other.
TOP LEFT: a wooden painter's easel with a small lovely canvas painted with a rainbow, green field and flowers, palette and brush on tray, complete easel legs.
TOP MIDDLE: a retro turquoise and cream tabletop record player on its own matching low wooden cabinet, lid open, black vinyl disc with rose center. No music notes.
TOP RIGHT: a little cat shaped arched ivory toy cupboard with coral ears and a cat face at the top; two cute closed doors with carved rosy paw details, short golden feet.
BOTTOM LEFT: a small tabletop fish tank sitting on a blue trimmed wooden stand, rectangular glass full of clear blue water, two tiny bright orange goldfish, aquatic plants, sand and pink seashells, bubbles INSIDE tank.
BOTTOM MIDDLE: a delightful little indoor reading tent, pastel yellow and cream striped canvas tipi pulled open with a mint and pink cushion inside; small fabric pennants across the opening, wooden poles.
BOTTOM RIGHT: a vintage cherry red toy kitchen, little blue-green kettle on the stove, sink, brass tap and a light pink oven door, two pots hanging above on its built-in stand. No flames.
True transparent background. No scenery, floors, labels, letters or numbers, no UI, no symbols or watermark, no cast shadows, no blurring, no halos, no grid.
```

</details>

## [trophy.webp](../assets/trophy.webp)

星のトロフィー

参照画像は [furniture.webp](../assets/furniture.webp) です。

<details>
<summary>生成プロンプト</summary>

```text
Use case: illustration-story. A single exquisite special prize figurine for a child's watercolor dollhouse game, in the same soft Japanese colored-pencil and luminous gouache style as the pieces in image 1, which is a style reference only. Portrait or square canvas. Centered full view, fully transparent background. Make one charming golden five-pointed STAR TROPHY: a warm yellow chubby satin-gold star about 55 percent of the width, with two tiny happy closed smiling eyes and a tiny smile. Delicate embossed outer double rim, painterly reflective shine with little white glints inside the star only. A pair of little symmetrical golden laurel branches cradling the star left and right, and an elegant lavender fabric ribbon bow below the star, on a polished honey wood trophy base. The low broad base has a WIDE front-facing EMPTY metallic ivory name plate with narrow golden trim. This plaque must be completely flat, empty and centered; the number is added by the game. Charming, ornate but readable as a small icon, three-quarter frontal view almost straight from front, soft warm pencil outlines, golden highlights, watercolor paper grain. Draw no other objects. Leave a narrow completely transparent margin on all sides. NO floating stars, no text, no letters or numbers, no ground, no cast shadow, no halo or vignette.
```

</details>
