const formatInventoryItemName = (name: string): string => {
  const rexReplacer = /([A-Z])([A-Z])([a-z])|([a-z])([A-Z])/g;
  const rexName = name
    .replace(rexReplacer, '$1$4 $2$3$5');
  const formattedName = rexName
    .charAt(0)
    .toUpperCase() + rexName.slice(1)

  return formattedName;
};

export default formatInventoryItemName;