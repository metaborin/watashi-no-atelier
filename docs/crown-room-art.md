# 王冠のお店「おへやセット」のイラスト

[おへやセットを試す](https://metaborin.github.io/watashi-no-atelier/#crown-room)　｜　[きせかえセットのイラスト](crown-art.md)

[![海のお城、星の音楽会、いちごのお茶会、こりゅうの森の部屋](crown-rooms.png)](https://metaborin.github.io/watashi-no-atelier/#crown-room)

内蔵の画像生成ツール（ImageGen）を使って、このアプリのために新しい背景４枚と、髪飾り・マットの透過画像を各１枚制作しました。アプリの素材はWebP形式です。見本には同じテーマのきせかえセットを合わせています。

| テーマ | 背景 | マット | 髪飾り |
| --- | --- | --- | --- |
| 海のお城 | 真珠の宮殿 | 貝がらマット | 真珠のピン |
| 星の音楽会 | 星空のホール | 音符のマット | 星のリボン |
| いちごのお茶会 | いちごカフェ | いちごマット | いちごのピン |
| こりゅうの森 | 木の上の家 | りゅうマット | つばさのピン |

## 画像の使い方

- 背景には既存の[ひだまり](../assets/room.webp)を参照しました。横長の部屋の床に、好きなマットや家具を重ねられます。
- 髪飾りは[既存の小物](../assets/extras.webp)を参照し、左上、右上、左下、右下の順に４テーマを配置しています。
- マットは上から１枚ずつ順番に切り替えます。髪飾りとマットの表示範囲は [src/art.js](../src/art.js) で指定しています。
- [お店の画面](crown-room-shop.png)で「大きく見る」を押すと、背景とマットの全体、髪飾りと着用例を見られます。

## 背景の共通プロンプト

４枚それぞれで、次の共通部分の末尾に半角スペースを１つ入れ、下のテーマ別の文章を続けました。

<details>
<summary>共通部分を開く</summary>

```text
Use case: stylized-concept. Transform the supplied original watercolor room background for our Japanese educational dress-up app into a very special themed edition of the same doll's room. Treat reference as style and layout guide. One single complete panoramic 2:1 illustration, edge to edge opaque landscape background. Match original straight-on dollhouse viewpoint and scale very closely. Exquisitely luminous, heartwarming hand-painted children's storybook watercolor on lightly textured cold press paper, confident thin hand-drawn warm brown outlines, delicate gouache highlights and rich but gentle jewel-like pastel colours. Original illustration, no franchise elements. No people, dolls, figures, characters, foreground furniture, rugs, textiles on the floor, UI, letters, logos, words, frames, borders or watermarks.
COMPOSITION FOR PLACING SPRITES: precisely the lowest 34 percent of the whole image must be a clear, EMPTY continuous walkable floor stretching from left to right; floor meets the wall along a straight horizontal line at 65% image height. No carpet, circles, steps, kitchen islands, tables, sofas, beds, chairs, loose objects or ornaments in that floor area. Preserve this open sunlit floor with only soft light patches for game play. The wall from 26% to 44% image width must be especially simple, pale and quiet behind the future foreground girl, with no salient objects there. One narrow shallow built-in open wardrobe with three dainty empty-of-people dresses on hangers at the far left, one short wall shelf or fitted low cabinet in the center (x=46–60%) with a few themed treasures, a glorious themed arched window on the right (centered at 76%, not behind the girl) entering from the top and extending to the base of the wall; smaller themed accents on the far right. The upper right third and the wardrobe are the important areas. Keep crisp, rounded, readable forms and softly painted areas for visual rest. Paint a new cohesive environment with different architecture and props for the described theme.
THEME:
```

</details>

## 真珠の宮殿

[保存先 `assets/coralhall.webp`](../assets/coralhall.webp)

<details>
<summary>テーマ別の追加部分を開く</summary>

```text
The Mermaid Pearl Palace, a magical underwater princess's private dressing salon with ivory shell arches outlined in honey gold filigree, pale mint and gentle seafoam blue walls, shell scallop mosaics and graceful pearl swags. The left wardrobe is shaped like an open seashell with pale pink lining, tiny pearl hangers and three sweet shell party dresses. A small pink coral candelabra, conch, turquoise perfume bottles, and shiny pearl in open pink clam on the center fitted cream-and-gold dresser. To the RIGHT, an enormous arched panoramic aquarium window with a big view into sunlit clear turquoise water, rays of dappled tropical sunlight, two or three cheerful tiny orange, yellow and blue reef fish passing by, bubbles, pastel pink fan corals and a distant fairytale spired coral city beyond. Frame window with gauzy coral-pink drapes and pearl clasps. Bottom third is warm iridescent pale peach and cream polished mother-of-pearl tiled floor with very subtle rippling reflections. The room itself is full of air, warm and bright; saturated water is visible ONLY through the window. Make this an enchanting, cozy, ultra special room.
```

</details>

## 星空のホール

[保存先 `assets/moonhall.webp`](../assets/moonhall.webp)

<details>
<summary>テーマ別の追加部分を開く</summary>

```text
Star music academy. Magical private celestial music salon in a tower above the clouds at night. Indigo and periwinkle wall panels with refined fine gold moldings and graceful stars. The left wardrobe is a midnight blue and ivory concert wardrobe crowned by a tiny gold lyre, three elegant flowy miniature concert dresses. Keep the blank space to the right of the wardrobe a luminous soft pale lavender gradient. In the center a small wall shelf shaped like a piano keyboard with a stack of musical score books, amber glass star lamp, a hand-sized decorative golden lyre and a round celestial clock. Tiny golden hanging notes, crescent and glass stars along the top edge. A grand right arched brass-trimmed window with pulled-back violet drapes looking out over lavender clouds, a radiant big golden crescent moon slightly below the top, twinkling constellations, a thin shooting star trail and distant glowing palace towers against a deep ultramarine sky. Contrast the magical cool blue sky with a warmly illuminated interior. No full size piano. Bottom third is empty pale honey maple wood boards with delicate cool periwinkle moonlight and warm golden light patches, light enough to place furniture.
```

</details>

## いちごカフェ

[保存先 `assets/berrycafe.webp`](../assets/berrycafe.webp)

<details>
<summary>テーマ別の追加部分を開く</summary>

```text
Strawberry garden café in spring sunshine. A sweet cottage patisserie decorated with strawberries, soft blush and warm buttery cream beadboard walls with rose red, fresh mint-green and strawberry pink trim. Floral fabric valances, tiny scalloped lacy white details, heart knobs, pink gingham accents, hanging copper cake molds and a tiny strawberry garland. Wardrobe on far left is an open pastel cream apron cupboard with charming berry dresses under a little red-and-white striped pâtisserie awning. An inviting wall bakery display with a few cute watercolor strawberry shortcakes under a glass dome, a pink teapot, little muffins, transparent jam jars and a bouquet of tiny white strawberry flowers on the center low wall dresser. Do not add freestanding tables, chairs, counters or a café sign. On the right, large arch-top window with frilly gingham curtains and a few hanging strawberry plants, looking onto cheerful sunlit green hills and a quaint pink-roof cottage surrounded by bright flowers under a clear blue sky. Bottom third is empty spacious honey blond wooden floorboards and delicate dappled morning sunshine. Lush red strawberries as a distinct accent but keep good visual breathing space.
```

</details>

## 木の上の家

[保存先 `assets/leafloft.webp`](../assets/leafloft.webp)

<details>
<summary>テーマ別の追加部分を開く</summary>

```text
A friendly enchanted little dragon's secret treehouse library high among spring leaves. Warm fantasy woodland reading nook, curved dark honey tree trunk beams with soft moss, tiny golden acorn pendant lamps glowing around the top corners and leafy vines. A quaint wardrobe built into the tree on the far left with oak leaf carvings, a little carved winged dragon emblem over its top, and three charming storybook tunics, one green robe with gold details. Keep open wall to its right pale golden-lime, no busy detail at 26-44% image width. The center rear wall is a cozy fitted little wooden bookcase with colorful fairy tale books, one ornate glowing dragon egg trophy, a small terrarium and old rolled maps. A big gold-edged circular round hobbit-style window on the right half with oak branches framing it, looking toward a lush and dreamy green forest canopy with two little distant fairy treehouses, sunbeams, soft forest hills, clear pale sky and amber fireflies. No actual dragons, animals or people. Bottom third is EMPTY smooth pale amber wooden plank floor with a few natural knotholes and honey dappled sunshine filtered through leaves. Warm, peaceful, magical and inviting.
```

</details>

## 髪飾り４点

[保存先 `assets/crownpins.webp`](../assets/crownpins.webp)

<details>
<summary>生成プロンプトを開く</summary>

```text
Use case: stylized-concept. Create a new 2x2 square transparent production-quality 4-sprite sheet for our original educational doll dress-up game, using the top row of the supplied reference sheet ONLY as the watercolor style and scale guide. Replace ALL previous art with FOUR completely new fancy jeweled hair barrettes only. One sprite centered in each of four equal square cells of the 2 by 2, transparent background throughout with clean fully transparent gaps, generous 6% padding inside each cell, no border or divider lines. All four pieces should be about the same size, about 82% of their own cell width and 58–64% of cell height. Each is a single compact wide hair clip that faces directly toward us at zero rotation. The thin rounded gold horizontal barrette base is mostly hidden UNDER the decoration like the reference. Entire silhouettes visible, smooth transparent edges, no marks outside the clip. Warm thin colored-pencil outlines, sumptuous storybook watercolor and gouache on paper, vivid playful contrasting colours and tiny dimensional highlights. Very clear bold recognizable silhouettes and just a few jewels since these will also be used at 35px. No faces or human hair, no items other than the four hair clips, no shadows on ground, no photos, no text or numbers.
Top left: Mermaid barrette. A fan-shaped coral pink scallop shell with ridged gold-trimmed edges and a fat glossy ivory pearl in the center, turquoise ocean leaves and tiny pearl bubbles on either side on a gold base.
Top right: A golden musical eighth note with a single big yellow star, both gleaming with a tiny light sparkle, resting on a dark royal violet bow with gold trim and one small amethyst center jewel. Whimsical starlit concert hair ribbon.
Bottom left: Fresh red strawberry duet! Two bright plump ripe red strawberries with dotted yellow seeds, two small white strawberry blossoms and fresh green leaves on a light pink and ivory gingham barrette bow. Bold recognizable icon.
Bottom right: A magical pair of little golden dragon wings curving up on either side of a prominent sparkling emerald green heart-shaped jewel in a gilded setting, with two tiny lime oak leaves and a gold bead on each tip. Broad rounded soft cute wings. No dragon body.
Exactly four finished hair accessories in two rows. Transparent background.
```

</details>

## マット４点

[保存先 `assets/crownmats.webp`](../assets/crownmats.webp)

<details>
<summary>生成プロンプトを開く</summary>

```text
Use case: stylized-concept. A transparent sprite sheet for a Japanese watercolor dollhouse app. Four large elegant plush round area rugs seen in strongly foreshortened perspective from the same slightly elevated viewpoint. Four SEPARATE very wide flat ellipses stacked vertically, each depicted in profile as a very wide and low OVAL. Transparent PNG canvas SQUARE (1:1), ONE COLUMN OF FOUR ROWS. Each carpet centered horizontally, each oval fills 92% of full canvas width but ONLY 19-20% of full canvas height. Vertical center positions 12.5%, 37.5%, 62.5%, 87.5%. Very clear empty transparent vertical gaps BETWEEN the four. All curved outer edges fully visible within canvas, gutters left and right. No other elements, environment, floor, text, lettering, numbers, labels, grid, border, loose objects, shadows or humans. Beautifully hand-painted watercolor and gouache children's picture book style with delicate golden umber colored-pencil lines, warm textile texture and detailed embroidery. Clear lovely bold designs recognizable at small game size. Embroidered patterns follow the flattened elliptical perspective and are entirely contained within each rug, similar to a three-part woven border on a magical carpet. Rich distinct colors. Four opulent but cozy playful heirloom mats for a child's room. Large enough visual motifs near the lower left and front edge.
First row top rug: seafoam turquoise plush oval with large pink scallop shells, pale golden starfish, curling embroidered pale waves, round ivory pearl scalloped edges and deep teal secondary rim.
Second row: rich royal indigo blue and violet sky celestial oval rug with a golden crescent moon, luminous embroidered gold stars and musical notes, a cream and blue piano keyboard pattern curved along the front outer trim bordered in honey gold cord.
Third row: rose pink oval rug with big red ripe strawberries, fresh green leaves and tiny white blossoms around the edge, red and ivory gingham border, cream scalloped lace trim.
Fourth bottom row: jade green woodland oval rug with a warm yellow-gold embossed looping little long dragon at the center, light lime leaf garlands and yellow blossoms on a dark forest green wide rim, golden braided edging.
Use a single full width mat per row for all four rows, absolutely no clipping, no overlaps and no background.
```

</details>
