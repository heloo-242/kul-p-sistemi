import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/auth/LoginScreen";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import ClubDetailsScreen from "../screens/member/ClubDetailsScreen";
import ClubsScreen from "../screens/member/ClubsScreen";
import ProfileScreen from "../screens/member/ProfileScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import FeatureScreen from "../screens/FeatureScreen";
import HomeScreen from "../screens/HomeScreen";
import PresidentDashboardScreen from "../screens/PresidentDashboardScreen";
import PresidentFeatureScreen from "../screens/PresidentFeatureScreen";
import SplashScreen from "../screens/SplashScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="Register"
          component={RegisterScreen}
        />

        <Stack.Screen
          name="Home"
          component={HomeScreen}
        />

        <Stack.Screen
          name="Clubs"
          component={ClubsScreen}
        />

        <Stack.Screen
          name="ClubDetails"
          component={ClubDetailsScreen}
        />

        <Stack.Screen
          name="Events"
          component={FeatureScreen}
        />

        <Stack.Screen
          name="Announcements"
          component={FeatureScreen}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
        />

        <Stack.Screen
          name="PresidentDashboard"
          component={PresidentDashboardScreen}
        />

        <Stack.Screen
          name="AdminDashboard"
          component={AdminDashboardScreen}
        />

        <Stack.Screen
          name="PresidentFeature"
          component={PresidentFeatureScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
