# 王冠のお店「きせかえセット」のイラスト

[王冠のお店を開く](https://metaborin.github.io/watashi-no-atelier/#crown)　｜　[おへやセットのイラスト](crown-room-art.md)

内蔵の画像生成ツール（ImageGen）で、このアプリの服・髪型・家具の絵を参考に、透過背景の新しい絵を３枚制作しました。服は左から、髪型と家具は左上、右上、左下、右下の順で、次の４テーマです。

| テーマ | 服 | 髪型 | 家具 |
| --- | --- | --- | --- |
| 海のお城 | 真珠のドレス | なみのツイン | お城の水そう |
| 星の音楽会 | 音楽会ドレス | 星のポニー | 星空のピアノ |
| いちごのお茶会 | いちごエプロン | いちごだんご | いちごのいす |
| こりゅうの森 | 金のりゅうの服 | 木の葉のあみ髪 | こりゅうの宝箱 |

WebP 形式で保存し、[描画処理](../src/art.js)で各部分の表示範囲を指定しています。ポーズに合わせて首の位置を調整し、以前の髪型と新しい服、以前の服と新しい髪型も組み合わせられます。[４テーマの見本](crown-themes.png)と[お店の画面](crown-shop.png)で使用例を確認できます。

## 服

[参照した絵 `assets/dolls.webp`](../assets/dolls.webp)　｜　[保存先 `assets/dolls14.webp`](../assets/dolls14.webp)

<details>
<summary>生成に使ったプロンプト</summary>

```text
Use case: identity-preserve. Precision edit of Reference 1, the horizontal watercolor doll sheet. A professional production-ready sprite sheet for the Crown Boutique in our original Japanese educational dress-up game. Exquisite luminous hand painted watercolor and gouache in gentle children's storybook style, very thin warm brown colored pencil outlines and delicate textile details. Preserve the reference art style and scale. These items are the highest level reward for completing a year of study. Transparent canvas in all unused areas, including gaps. Complete standalone cutouts with clean edges, fully visible, separate sprites, centered in their own cells, no shadows behind the art, no floor, glow or dust outside silhouettes. No words, writing, titles, numbers, labels, watermarks, logos, stickers, printed sheet marks, grid or decorative borders.
LAYOUT MUST MATCH SOURCE. Extra wide transparent PNG exactly 2.5:1 aspect ratio. FOUR full body dolls arranged in a SINGLE horizontal row in four identical adjacent cells. Same head size, head tilt, smile, eyes, chin, neck, same plain unadorned brown bob haircut, same hands holding edges of skirts, ankles and shoes positions, pose, scale and proportions as the originals. Do not change the hairstyles or add head ornaments. Change only the four outfits, socks and shoes. Keep the whole skirt in each cell, narrow enough to leave a clear 2% width gutter between sprites, skirt is no wider than 22.5% of the overall image, with the centers of the girls at x12.5%,37.5%,62.5%,87.5%. Preserve short visible neck and blouse collars in position, feet level and both shoes fully visible. Keep tiny transparent top and bottom margins. Four very special, beautifully varied, knee-length puff sleeve dresses appropriate for a primary school girl, with elaborate embroidery in confident colors and original motifs, each charming and iconic even at small size.
Left to right:
1. Pearl Palace under the sea. A bright turquoise and seafoam tiered party dress, coral pink shell-shaped brooch, scalloped wave hem, tiny lustrous pearls draped along the skirt, pearly lilac shell and coral embroidery, white chiffon puff sleeves, cream ankle socks and pearl mint shoes.
2. Starlight Recital. A deep royal indigo blue concert gown with a short navy bolero, golden epaulette piping, crisp ivory Peter Pan collar, golden bow with a violet jewel, lively piano keys along a cream border at the hem, gold musical notes, a constellation of little embroidered stars. Ivory ankle socks and navy polished Mary Janes.
3. Strawberry Patisserie. A strawberry-rose red and pink gingham dress with short rounded sleeves, white lace collar, a doll-sized rounded ivory frilled apron, rows of dimensional red strawberries with fresh green leaves and whipped-cream-like scalloped lace trim, rose red bow sash and shiny red shoes with white frilled socks.
4. Little Dragon's enchanted garden. A gorgeous green and pale lime short robe-inspired dress with gold cloud trim, a braided gold sash and bright mandarin knot ornament, flutter sleeves and a layered flared skirt. A single cute serpentine golden baby dragon with a tiny horn and curling tail embroidered among little leaves along the forest green lower hem, gold trim. White socks and forest-green slippers.
No props, no extra objects or characters. EXACT same original complete dolls with plain brown bob as in Reference 1, four centered sprites only.
```

</details>

## 髪型

[参照した絵 `assets/salon.webp`](../assets/salon.webp)　｜　[保存先 `assets/crownhair.webp`](../assets/crownhair.webp)

<details>
<summary>生成に使ったプロンプト</summary>

```text
Use case: identity-preserve. Edit the reference sprite sheet of our game's original smiling girl. A professional production-ready sprite sheet for the Crown Boutique in our original Japanese educational dress-up game. Exquisite luminous hand painted watercolor and gouache in gentle children's storybook style, very thin warm brown colored pencil outlines and delicate textile details. Preserve the reference art style and scale. These items are the highest level reward for completing a year of study. Transparent canvas in all unused areas, including gaps. Complete standalone cutouts with clean edges, fully visible, separate sprites, centered in their own cells, no shadows behind the art, no floor, glow or dust outside silhouettes. No words, writing, titles, numbers, labels, watermarks, logos, stickers, printed sheet marks, grid or decorative borders.
Rearrange to a SQUARE 1:1 transparent PNG of exactly FOUR interchangeable smiling face and hair sprites in a strict 2 columns by 2 rows grid. Four isolated heads ONLY. The original reference has 6 heads but we need ONLY FOUR new styles. No bodies, necks, shoulders or costume. Each head occupies its own square with a clean transparent gutter and a consistent 4% breathing space all around, even between curls. All faces are exactly the same size and angle as each other. The four identical faces are 45% as wide as each cell with the same brown eyes, youthful joyful open smile, blush, cheeks, chin, playful tilt and orientation as reference. Keep the ENTIRE silhouette in each cell. Braids and curls beside cheeks may descend slightly below chin level; leave the center below each chin fully transparent for the neck.
Top left: Pearl Palace under the sea. Light aquamarine hair in two low looped bubble pigtails, softly waved bangs, glossy sea-glass highlights, pearly bead ties and tiny peach seashells.
Top right: Starlight Recital. Silvery lavender hair with a striking swept-up, softly curled high side ponytail flowing toward the viewer's left, a dark indigo ribbon with gold star ornaments, soft fringe and elegant curled wisps.
Bottom left: Strawberry Patisserie. Warm chocolate-brown hair arranged as two fluffy symmetrical high spiral buns with short glossy curls at the sides, tiny white flowers with two miniature red strawberries, two pink gingham bows, sweet straight bangs.
Bottom right: Little Dragon's enchanted garden. Warm copper-orange hair with a chunky plait curled around to the viewer's left, golden leaf hair pins, emerald green silk ribbon tucked into the braid, swooping wispy bangs, a few winding locks. No horns.
All have identical, recognizable original smiling faces and no change in expression, with rich light and very clear silhouettes. Enforce exactly TWO by TWO layout, no clipping, no overlap.
```

</details>

## 家具

[参照した絵 `assets/furniture.webp`](../assets/furniture.webp)　｜　[保存先 `assets/crownroom.webp`](../assets/crownroom.webp)

<details>
<summary>生成に使ったプロンプト</summary>

```text
Use case: stylized-concept. Transform the original furniture reference sheet into an exclusive collection of four special room furnishings. A professional production-ready sprite sheet for the Crown Boutique in our original Japanese educational dress-up game. Exquisite luminous hand painted watercolor and gouache in gentle children's storybook style, very thin warm brown colored pencil outlines and delicate textile details. Preserve the reference art style and scale. These items are the highest level reward for completing a year of study. Transparent canvas in all unused areas, including gaps. Complete standalone cutouts with clean edges, fully visible, separate sprites, centered in their own cells, no shadows behind the art, no floor, glow or dust outside silhouettes. No words, writing, titles, numbers, labels, watermarks, logos, stickers, printed sheet marks, grid or decorative borders.
Square 1:1 transparent PNG with ONLY FOUR pieces of furniture, strict 2 by 2 even grid, two rows each with two isolated furniture sprites. The reference contains six, output four only. Each complete freestanding object takes up about 86% width or height of its own invisible square with clean transparent gaps and margins on every side. No environment, floor, panels, square cards or backgrounds. Lively children's picture-book collectible miniature furniture, rendered in watercolor with slightly elevated front view like the reference, small details but strong readable shapes. Fill large surfaces with luminous, vibrant color.
TOP LEFT: Pearl Palace, a spectacular round domed royal AQUARIUM. Three bright tropical fish swim around a tiny ivory and pink pearl castle, with turquoise water, colorful coral and pearl bubbles inside a curved glass dome. A large coral pink clam with a pearl at its apex. It stands on a short ornate teal and gilded rococo cabinet with curly feet. One single complete decorative object with a beautiful curved silhouette.
TOP RIGHT: Starlight Recital, a marvelous deep royal blue glossy baby GRAND PIANO with curved golden legs and the lid held open, gold stars and a moon on the navy enamel lid, elegant golden details. Clearly visible beautiful ivory and ebony keys in front, facing the viewer slightly to the left. No separate stool. Single magical object.
BOTTOM LEFT: Strawberry Patisserie, a very cozy oversized red STRAWBERRY-shaped reading canopy armchair. A bright red ripe strawberry exterior with little golden seeds, green leaf cap, a wide cutout containing one cream tufted cushion with a pink small heart pillow, draped rose gingham side curtains tied with bows, scalloped white lace along the base. Four tiny wooden feet. Cozy enough for a doll. One piece of playful nursery furniture.
BOTTOM RIGHT: Little Dragon's enchanted garden, a tiny adorable chubby mint green baby DRAGON with closed sleeping eyes and small folded wings, a soft pale gold belly, two tiny warm gold horns and a curled tail, asleep on a plump emerald velvet cushion upon an open little ornate honey wood TREASURE CHEST with golden trim, tiny flowers and trailing leafy vines. A few gems peeking within. The dragon is original and cute, fills the top of this furnishing. It forms one coherent beautiful collectible. No other separate parts.
No dolls or people. FOUR objects exactly, centered at (25%,25%),(75%,25%),(25%,75%),(75%,75%) with visible transparent gaps.
```

</details>
