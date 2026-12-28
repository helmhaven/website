# Helmy, the helper character

`helmy.glb` is Helmhaven's floating helper. The 3D model was generated with
[Meshy](https://www.meshy.ai) for this project. The web copy keeps every
triangle of the original export (about 99,000) with 12-bit normals, and
re-encodes its textures as JPEG at 1024 px (colour and normal) and 512 px
(metal and roughness).

It was made on a paid Meshy plan, so it belongs to this project's owner and
needs no credit.

## His design isn't free to use

Helmy is Helmhaven's mascot. He is welcome wherever Helmhaven runs, but all
rights to his design are reserved. That covers `helmy.glb`, the picture
`assets/agent-helper.png`, and every other image or animation of him. The
AGPL 3.0 in `LICENSE` covers the code, including the code that moves him, and
not the character.

What you may do:

- run Helmhaven with Helmy in it, also when you changed it for yourself
- pass on complete, unchanged copies of Helmhaven that hold him
- show him in screenshots, posts, videos and reviews about Helmhaven

What needs the owner's written permission first:

- using him in or for anything else, such as another project, product or logo
- changing him, or making new pictures or models of him
- selling him, or anything with him on it
- training a model on him

If you pass on a changed version of Helmhaven, take Helmy out first: put your
own files in place of `helmy.glb` and `agent-helper.png`.

The animation is done in code (`src/ui/agent-helper-3d.js`); the model itself
has no skeleton or animation data.
