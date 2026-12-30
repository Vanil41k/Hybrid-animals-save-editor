// id для файла сейва. Подтверждены файлом только alligator и racoon,
// остальные выведены из названий на вики (строчными, без пробелов)
const names = `Airplane,Alligator,Alpaca,Angel,Ant,Asparagus,Astronaut,Avocado,Baboon,Banana,Bat,Bear,Beaver,Bicycle,Bunny,Butterfly,Camel,Car,Carrot,Caterpillar,Chameleon,Cheeseburger,Chicken,Chickenwing,Chihuahua,Chimpanzee,Chinchilla,Cockroach,Cookie,Corgi,Corn,Cow,Crab,Crow,Cupcake,Devil,Dolphin,Doughnut,Dragon,Duck,Dwarf,Eagle,Elephant,Flamingo,Fly,Fork,Fox,Frenchfries,Frog,Garbage Truck,Gecko,Giraffe,Goat,Goose,Gorilla,Grasshopper,Great Dane,Guitar,Hedgehog,Helicopter,Hippo,Horse,Hotdog,Human,Hummingbird,Influencer,Kangaroo,Kitten,Komodo Dragon,Ladybug,Lion,Macaw,Manatee,Mantis,Moose,Mouse,Narwhal,Ninja,Octopus,Orangutan,Ostrich,Owl,Panda,Panther,Peacock,Pig,Pineapple,Pizza,PolarBear,Politician,Poodle,Pufferfish,Puffin,Pug,Pumpkin,Raccoon,Raptor,Red Panda,Rhino,Salmon,Samurai,Santa,Scorpion,Seagull,Seahorse,Shark,Shiba inu,Skunk,Slide,Sloth,Snail,Snake,Spider,Squirrel,Starfish,Stingray,Tiger,Tree,T-Rex,Turtle,Unicorn,Vulture,Walrus,Wasp,Watermelon,Wolf,Yeti`.split(',')

export default names.map(name => ({
  name,
  id: name === 'Raccoon' ? 'racoon' : name.toLowerCase().replace(/[ -]/g, '')
}))
