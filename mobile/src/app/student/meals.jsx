import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const weeklyMenu = {
  Monday: {
    morning: "Idli",
    afternoon: "Rice, Thota Kura Pappu & Chips",
    night: "Rice & Cabbage 65",
  },

  Tuesday: {
    morning: "Mysore Bonda",
    afternoon: "Rice & Egg Curry",
    night: "Corn Rice",
  },

  Wednesday: {
    morning: "Utthappa",
    afternoon: "Rice & Chicken Curry",
    night: "Rice & Atikaya Fry",
  },

  Thursday: {
    morning: "Dosa",
    afternoon: "Bagara Rice & Potato Curry",
    night: "Rice & Lady's Fingers Fry",
  },

  Friday: {
    morning: "Chapathi",
    afternoon: "Rice & Egg Fry",
    night: "Rice & Dondakaya 65",
  },

  Saturday: {
    morning: "Pesarattu",
    afternoon: "Rice, Thota Kura Pappu & Chips",
    night: "Rice & Chikkudukaya Kura",
  },

  Sunday: {
    morning: "Pulihora",
    afternoon: "Bagara Rice & Chicken",
    night: "Rice & Potato Fry",
  },
};

const mealDetails = [
  {
    key: "morning",
    title: "Morning",
    icon: "sunny-outline",
    time: "Breakfast",
  },
  {
    key: "afternoon",
    title: "Afternoon",
    icon: "restaurant-outline",
    time: "Lunch",
  },
  {
    key: "night",
    title: "Night",
    icon: "moon-outline",
    time: "Dinner",
  },
];

export default function MealsScreen() {
  const router = useRouter();

  // Get today's day automatically
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const todayMenu = weeklyMenu[today];

  // Format today's date
  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
        bounces={true}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color="#07162D"
            />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.smallTitle}>
              HOSTEL MESS
            </Text>

            <Text style={styles.title}>
              Today's Meals
            </Text>
          </View>

          <View style={styles.headerSpace} />
        </View>

        {/* Today's Date */}
        <View style={styles.dateCard}>
          <View style={styles.dateIcon}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color="#087A57"
            />
          </View>

          <View style={styles.dateInfo}>
            <Text style={styles.dateLabel}>
              TODAY
            </Text>

            <Text style={styles.dateText}>
              {today}, {formattedDate}
            </Text>
          </View>
        </View>

        {/* Today's Menu */}
        <Text style={styles.sectionTitle}>
          Today's Menu
        </Text>

        {mealDetails.map((meal) => (
          <View
            key={meal.key}
            style={styles.mealCard}
          >
            {/* Meal Header */}
            <View style={styles.mealHeader}>
              <View style={styles.mealIcon}>
                <Ionicons
                  name={meal.icon}
                  size={30}
                  color="#087A57"
                />
              </View>

              <View style={styles.mealTitleContainer}>
                <Text style={styles.mealTitle}>
                  {meal.title}
                </Text>

                <Text style={styles.mealSubtitle}>
                  {meal.time}
                </Text>
              </View>
            </View>

            {/* Menu */}
            <View style={styles.menuBox}>
              <Text style={styles.menuLabel}>
                MENU
              </Text>

              <Text style={styles.menuText}>
                {todayMenu[meal.key]}
              </Text>
            </View>
          </View>
        ))}

        {/* Weekly Menu */}
        <Text style={styles.sectionTitle}>
          Weekly Menu
        </Text>

        {Object.entries(weeklyMenu).map(
          ([day, menu]) => {
            const isToday = day === today;

            return (
              <View
                key={day}
                style={[
                  styles.weekCard,
                  isToday && styles.todayCard,
                ]}
              >
                {/* Day */}
                <View style={styles.dayContainer}>
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.todayText,
                    ]}
                  >
                    {day}
                  </Text>

                  {isToday && (
                    <View style={styles.todayBadge}>
                      <Text style={styles.todayBadgeText}>
                        TODAY
                      </Text>
                    </View>
                  )}
                </View>

                {/* Morning */}
                <View style={styles.weekMeal}>
                  <View style={styles.weekIcon}>
                    <Ionicons
                      name="sunny-outline"
                      size={17}
                      color="#087A57"
                    />
                  </View>

                  <View style={styles.weekMealContent}>
                    <Text style={styles.weekMealLabel}>
                      Morning
                    </Text>

                    <Text style={styles.weekMealText}>
                      {menu.morning}
                    </Text>
                  </View>
                </View>

                {/* Afternoon */}
                <View style={styles.weekMeal}>
                  <View style={styles.weekIcon}>
                    <Ionicons
                      name="restaurant-outline"
                      size={17}
                      color="#087A57"
                    />
                  </View>

                  <View style={styles.weekMealContent}>
                    <Text style={styles.weekMealLabel}>
                      Afternoon
                    </Text>

                    <Text style={styles.weekMealText}>
                      {menu.afternoon}
                    </Text>
                  </View>
                </View>

                {/* Night */}
                <View style={styles.weekMeal}>
                  <View style={styles.weekIcon}>
                    <Ionicons
                      name="moon-outline"
                      size={17}
                      color="#087A57"
                    />
                  </View>

                  <View style={styles.weekMealContent}>
                    <Text style={styles.weekMealLabel}>
                      Night
                    </Text>

                    <Text style={styles.weekMealText}>
                      {menu.night}
                    </Text>
                  </View>
                </View>
              </View>
            );
          }
        )}

        {/* Information */}
        <View style={styles.noteCard}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="#087A57"
          />

          <Text style={styles.noteText}>
            Scan the QR code displayed at the mess counter
            during the meal session to mark your attendance.
          </Text>
        </View>

        {/* Extra bottom space for scrolling */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FD",
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 80,
    flexGrow: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },

  headerText: {
    alignItems: "center",
  },

  headerSpace: {
    width: 45,
  },

  smallTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#087A57",
    letterSpacing: 1.4,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#07162D",
    marginTop: 2,
  },

  dateCard: {
    backgroundColor: "#E8F5F0",
    borderRadius: 18,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  dateIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  dateInfo: {
    marginLeft: 12,
  },

  dateLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#087A57",
    letterSpacing: 1,
  },

  dateText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#07162D",
    marginTop: 3,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#07162D",
    marginTop: 20,
    marginBottom: 14,
  },

  mealCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8E9EE",
    elevation: 3,
  },

  mealHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  mealIcon: {
    width: 56,
    height: 56,
    borderRadius: 17,
    backgroundColor: "#E8F5F0",
    alignItems: "center",
    justifyContent: "center",
  },

  mealTitleContainer: {
    marginLeft: 14,
  },

  mealTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#07162D",
  },

  mealSubtitle: {
    fontSize: 12,
    color: "#747A84",
    marginTop: 4,
  },

  menuBox: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#ECEEF2",
  },

  menuLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#087A57",
    letterSpacing: 1,
  },

  menuText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#343942",
    marginTop: 6,
    lineHeight: 23,
  },

  weekCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E8E9EE",
    elevation: 2,
  },

  todayCard: {
    borderWidth: 2,
    borderColor: "#087A57",
    backgroundColor: "#F8FCFA",
  },

  dayContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  dayText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#07162D",
  },

  todayText: {
    color: "#087A57",
  },

  todayBadge: {
    backgroundColor: "#087A57",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  todayBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },

  weekMeal: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 9,
  },

  weekIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#E8F5F0",
    alignItems: "center",
    justifyContent: "center",
  },

  weekMealContent: {
    flex: 1,
    marginLeft: 9,
  },

  weekMealLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#087A57",
    marginBottom: 2,
  },

  weekMealText: {
    fontSize: 13,
    color: "#555C67",
    lineHeight: 19,
  },

  noteCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E8E9EE",
  },

  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#68707C",
    marginLeft: 10,
  },

  bottomSpace: {
    height: 30,
  },
});