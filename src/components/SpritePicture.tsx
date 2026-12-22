import React from 'react';

import { pictureUrl } from '../game/pixelArt';
import type { Picture } from '../game/shading';

interface Props extends React.SVGProps<SVGImageElement> {
  picture: Picture;
}

/** A finished sprite picture, for use inside an svg. */
const SpritePicture = ({ picture, ...rest }: Props) => (
  <image
    href={pictureUrl(picture)}
    width={picture.width}
    height={picture.height}
    {...rest}
  />
);

export default SpritePicture;
