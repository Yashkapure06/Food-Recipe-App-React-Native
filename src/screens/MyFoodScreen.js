// import { View, Text, TextInput, Button, StyleSheet, ScrollView, TouchableOpacity, Image } from "react-native";
// import React, { useState } from "react";
// import * as ImagePicker from "expo-image-picker";
// import { useNavigation } from "@react-navigation/native";
// import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen";

// export default function MyFoodScreen() {
//   const [showForm, setShowForm] = useState(false); // State to show/hide the form
//   const [foodName, setFoodName] = useState("");
//   const [image, setImage] = useState(null); // State for the uploaded image
//   const [ingredients, setIngredients] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const navigation = useNavigation();

//   const handleSave = () => {
//     const newRecipe = {
//       foodName,
//       image, // use the image URI from the picker
//       ingredients: ingredients.split(",").map((ingredient) => ingredient.trim()),
//       instructions,
//     };

//     // Navigate to your "CustomRecipes" screen, passing the new recipe
//     navigation.navigate("CustomRecipes", { newRecipe });
//   };

//   // Function to pick an image
//   const pickImage = async () => {
//     // Request permission to access the media library
//     const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

//     if (!permissionResult.granted) {
//       alert("Permission to access the media library is required!");
//       return;
//     }

//     // Launch the image picker
//     let result = await ImagePicker.launchImageLibraryAsync({
//       mediaTypes: ImagePicker.MediaTypeOptions.Images,
//       allowsEditing: true,
//       aspect: [4, 3],
//       quality: 1,
//     });

//     if (!result.canceled) {
//       setImage(result.assets[0].uri); // Set the image URI
//     }
//   };

//   if (!showForm) {
//     return (
//       <View style={styles.centeredContainer}>
//         <TouchableOpacity onPress={() => setShowForm(true)} style={styles.addButton}>
//           <Text style={styles.addButtonText}>Add New Recipe</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       <Text style={styles.title}>Add New Recipe</Text>

//       <TextInput
//         placeholder="Food Name"
//         value={foodName}
//         onChangeText={setFoodName}
//         style={styles.input}
//       />

//       {/* Image Picker Section */}
//       <View style={styles.imagePickerContainer}>
//         {image ? (
//           <Image source={{ uri: image }} style={styles.imagePreview} />
//         ) : (
//           <Text>No Image Selected</Text>
//         )}
//         <Button title="Upload Image" onPress={pickImage} />
//       </View>

//       <TextInput
//         placeholder="Ingredients (comma separated)"
//         value={ingredients}
//         onChangeText={setIngredients}
//         style={styles.input}
//       />

//       <TextInput
//         placeholder="Instructions"
//         value={instructions}
//         onChangeText={setInstructions}
//         style={[styles.input, styles.textArea]}
//         multiline
//         numberOfLines={4}
//       />

//       <Button title="Save" onPress={handleSave} />
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//   },
//   centeredContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   title: {
//     fontSize: hp(3),
//     fontWeight: "bold",
//     marginBottom: 20,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 10,
//     padding: 10,
//     marginBottom: 20,
//     fontSize: hp(2),
//   },
//   textArea: {
//     height: hp(15),
//   },
//   imagePickerContainer: {
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   imagePreview: {
//     width: wp(50),
//     height: hp(25),
//     borderRadius: 10,
//     marginBottom: 10,
//   },
//   addButton: {
//     backgroundColor: "#4ADE80", // Tailwind color for green
//     paddingVertical: 15,
//     paddingHorizontal: 30,
//     borderRadius: 10,
//   },
//   addButtonText: {
//     color: "white",
//     fontSize: hp(2.5),
//     fontWeight: "bold",
//   },
// });
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

export default function MyFoodScreen({ navigation }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const storedRecipes = await AsyncStorage.getItem("customRecipes");
        if (storedRecipes) {
          setRecipes(JSON.parse(storedRecipes));
        }
      } catch (error) {
        console.error("Failed to load recipes.", error);
      }
    };

    fetchRecipes();
  }, []);

  const handleAddRecipe = () => {
    navigation.navigate("CustomRecipeFormScreen", {
      onRecipeAdded: async () => {
        setLoading(true);
        try {
          const storedRecipes = await AsyncStorage.getItem("customRecipes");
          if (storedRecipes) {
            setRecipes(JSON.parse(storedRecipes));
          }
        } catch (error) {
          console.error("Failed to reload recipes.", error);
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleRecipeClick = (recipe) => {
    navigation.navigate("CustomRecipes", { newRecipe: recipe });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleAddRecipe} style={styles.addButton}>
        <Text style={styles.addButtonText}>Add New Recipe</Text>
      </TouchableOpacity>
      {loading ? (
        <ActivityIndicator size="large" color="#f59e0b" />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {recipes.length === 0 ? (
            <Text>No recipes added yet.</Text>
          ) : (
            recipes.map((recipe, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleRecipeClick(recipe)}
              >
                <View style={styles.recipeCard}>
                  {recipe.image && (
                    <Image
                      source={{ uri: recipe.image }}
                      style={styles.recipeImage}
                    />
                  )}
                  <Text style={styles.recipeTitle}>{recipe.foodName}</Text>
                  <Text>{recipe.ingredients.substring(0, 10) + "..."}</Text>
                  <Text>{recipe.instructions.substring(0, 10) + "..."}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp(4),
  },
  addButton: {
    backgroundColor: "#f59e0b",
    padding: wp(2),
    marginTop: hp(4),
    alignItems: "center",
    borderRadius: 5,
    marginBottom: hp(2),
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  scrollContainer: {
    paddingBottom: hp(2),
  },
  recipeCard: {
    backgroundColor: "#fff",
    padding: wp(4),
    borderRadius: 5,
    marginBottom: hp(2),
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  recipeImage: {
    //   width: wp(100),
    height: hp(30),
    borderRadius: 5,
    marginBottom: hp(2),
  },
  recipeTitle: {
    fontSize: hp(2.5),
    fontWeight: "bold",
    marginVertical: hp(1),
  },
});
