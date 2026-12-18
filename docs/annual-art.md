# 年間ミッションのイラスト「四季の花時計」

[年間ミッションを開く](https://metaborin.github.io/watashi-no-atelier/#annual)　｜　[３点を合わせた画面](annual.png)　｜　[配布している画像](../assets/yearbook.webp)

年間のプレゼントは **花めぐりドレス**、**花かんむりあみ**、**四季の花時計** の３点です。ドレスのすそと時計には、桜・ひまわり・もみじ・雪の結晶をあしらいました。

このアプリの [服](../assets/dolls.webp)、[髪型](../assets/salon.webp)、[家具](../assets/furniture.webp) を参照して、内蔵の画像生成ツールで１枚の透過PNGを制作しました。透明度を保ったままWebPに変換して [assets/yearbook.webp](../assets/yearbook.webp) に保存しています。お子さんの写真や学習記録は使っていません。

表示範囲と髪型の重ね合わせは [src/art.js](../src/art.js)、獲得条件は [src/annual.js](../src/annual.js) にあります。

<details>
<summary>生成プロンプト</summary>

```text
Use case: identity-preserve. Create a single transparent square production game sprite atlas for the grand annual 12-month reward in our Japanese children's educational dress-up app. Edit/rearrange the attached three original game art references to give us exactly THREE separate sprites in this one atlas. Expert hand-painted watercolor with warm colored-pencil edges, the same cute high quality picture-book style, age, face, charm, lighting and view as the three originals. A grand matching set inspired by a clock that celebrates the four seasons, with antique gold, peacock teal, pink blossoms and tiny star jewels. LAYOUT is strict: transparent space separates all 3 sprites, no other objects, no cropped parts, 1:1 square canvas.
LEFT half, from x2% to x54%, centered 28%, one full body of the exact original small girl from the first doll in Reference 1. Hair, eyes, face, head tilt, neck, hands, anatomy, body proportions and pose must stay exactly the same, two sweet brown eyes and a joyful open smile, plain original unadorned chin-length chestnut brown bob, NO head accessory. She holds the edges of her flared skirt. Match the original doll framing and proportions with shoes and entire top of hair visible. A special new ball dress, modest and age-appropriate: elegant ivory puff sleeves, high rounded collar, deep peacock teal bodice with gold piping, small sparkling pink heart gem with a golden ribbon at the waist. Exquisite full knee-length layered teal and pale turquoise skirt embroidered along the hem with a delicate gold garland of pink cherry blossoms, little sunflowers, orange maple leaves, and ivory snowflakes, like the four seasons. Scalloped ivory lace edge. Ivory ankle socks and golden Mary Jane shoes. Maintain the exact same girl and pose. Empty transparent vertical gutter to the right of her.
UPPER RIGHT quarter within x57-98%, y2-46%: one and only one separate isolated smiling face with a very special hairstyle, precisely matching the original girl's face, angle, brown eyes, expression and cheek blush in reference 2. Face with hair only, NO neck, no shoulders, no body. A lustrous honey-rose blonde braided crown wrapping over the top of her head with delicate soft wispy bangs, a voluminous low braided side bun, curly tendrils and a few tiny pink and teal flowers with gold star pins woven into the braid. Elegant silhouette, festive, fully visible. Chin at bottom center, little to no hair below chin level. The head is a separate interchangeable game piece, with a margin around it.
LOWER RIGHT quarter within x58-97%, y50-98%: one single standing ornate fantasy grandfather clock as a piece of collectible toy furniture viewed from the front, with curled feet. Match the gentle nursery furniture painting style of reference 3. An elegant turquoise-and-cream wooden cabinet, a large round ivory analog clock face with gold hour marks and exactly two elegant gold hands, a gold crescent and star finial, softly glimmering star pendulum visible in a glass door. Adorn the round frame with a little wreath of pink sakura, yellow sunflowers, orange maple leaves and white snowflakes, just like her dress. Colorful and legible at small size. One whimsical ornate object with a base and no detached elements.
No overlaps. One single full girl with original unadorned brown bob on the left, only the alternative head on the upper right and one freestanding magical clock on the lower right. Don't draw any other characters, shapes, furniture, hair, names or lettering. No background, no panels, shadows, floor, gradient, outlines around sprites, watermarks, sheet marks or borders. Fully transparent empty space around all sprites.
```

</details>
