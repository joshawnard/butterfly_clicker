const formatInventoryItemName = (name: string): string => {
  const split = name.split(".");
  const type = split[0];
  const objname = split[1]
  // const rexReplacer = /([A-Z])([A-Z])([a-z])|([a-z])([A-Z])/g;
  // const rexName = name
  //   .replace(rexReplacer, '$1$4 $2$3$5');
  const formattedType = type
    .charAt(0)
    .toUpperCase() + type.slice(1)

  return `${formattedType} ${objname}`;
};

export default formatInventoryItemName;