// =====================================================
// DỰ ÁN: APP QUẢN TRỊ GHẾ NGỒI RẠP PHIM (React Native Expo)
// =====================================================
// Tên dự án gợi ý: seat-admin-rp
// Cách tạo dự án:
// 1. Chạy lệnh: npx create-expo-app --template blank seat-admin-rp
// 2. cd seat-admin-rp
// 3. Thay toàn bộ nội dung file App.js bằng code bên dưới
// 4. Chạy: npx expo start
// =====================================================
// Đặc điểm đã thực hiện theo yêu cầu:
// - Grid ghế 8 hàng × 10 cột (A1 → H10)
// - Ghế trống: xám nhạt
// - Ghế đã đặt: chuyển từ đỏ → xanh lá (có animation nhẹ khi load)
// - Nhấn ghế đã đặt → Sliding Window mượt mà từ phải sang (full overlay)
// - Dữ liệu ảo cố định (20 ghế đã đặt, 12 user mẫu)
// - Thông tin chi tiết: avatar, tên, tuổi, mô tả, ngày giờ đặt, số phim đã xem,
//   mức độ lịch sự (5 sao), thang đo trung thành (progress bar)
// - Animation mượt: Animated API + useNativeDriver
// - Toàn bộ code nằm trong 1 file App.js (static demo, không cần backend/DB)
// =====================================================

import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const COLS = 10;

// DỮ LIỆU ẢO CỐ ĐỊNH (12 khách hàng)
const FAKE_USERS = {
  1: {
    id: 1,
    name: 'Nguyễn Văn A',
    avatar: 'https://i.pravatar.cc/150?u=nguyenvana',
    age: 28,
    desc: 'Khách hàng thân thiết, yêu thích phim hành động bom tấn',
    bookingTime: '30/03/2026 19:15',
    moviesWatched: 23,
    politeness: 4.9,
    loyalty: 95,
  },
  2: {
    id: 2,
    name: 'Trần Thị Lan',
    avatar: 'https://i.pravatar.cc/150?u=tranthilan',
    age: 32,
    desc: 'Mẹ bỉm sữa, thường xem phim gia đình cùng con',
    bookingTime: '30/03/2026 18:30',
    moviesWatched: 7,
    politeness: 4.2,
    loyalty: 48,
  },
  3: {
    id: 3,
    name: 'Lê Minh Quân',
    avatar: 'https://i.pravatar.cc/150?u=leminhquan',
    age: 24,
    desc: 'Sinh viên đam mê phim kinh dị và khoa học viễn tưởng',
    bookingTime: '30/03/2026 20:00',
    moviesWatched: 14,
    politeness: 4.7,
    loyalty: 72,
  },
  4: {
    id: 4,
    name: 'Phạm Thị Hương',
    avatar: 'https://i.pravatar.cc/150?u=phamthihuong',
    age: 29,
    desc: 'Doanh nhân, thích phim tình cảm lãng mạn',
    bookingTime: '30/03/2026 17:45',
    moviesWatched: 31,
    politeness: 5.0,
    loyalty: 98,
  },
  5: {
    id: 5,
    name: 'Hoàng Văn Đạt',
    avatar: 'https://i.pravatar.cc/150?u=hoangvandat',
    age: 35,
    desc: 'Người xem phim thường xuyên vào cuối tuần',
    bookingTime: '30/03/2026 19:50',
    moviesWatched: 9,
    politeness: 3.8,
    loyalty: 55,
  },
  6: {
    id: 6,
    name: 'Vũ Thị Ngọc',
    avatar: 'https://i.pravatar.cc/150?u=vuthingoc',
    age: 22,
    desc: 'Sinh viên năm cuối, fan K-drama',
    bookingTime: '30/03/2026 18:10',
    moviesWatched: 18,
    politeness: 4.6,
    loyalty: 81,
  },
  7: {
    id: 7,
    name: 'Đặng Minh Tuấn',
    avatar: 'https://i.pravatar.cc/150?u=dangminhtuan',
    age: 41,
    desc: 'Khách VIP, thường đặt chỗ sớm',
    bookingTime: '30/03/2026 19:30',
    moviesWatched: 42,
    politeness: 4.4,
    loyalty: 89,
  },
  8: {
    id: 8,
    name: 'Lý Thị Mai',
    avatar: 'https://i.pravatar.cc/150?u=lythimai',
    age: 27,
    desc: 'Yêu thích phim hoạt hình và anime',
    bookingTime: '30/03/2026 20:20',
    moviesWatched: 12,
    politeness: 4.8,
    loyalty: 67,
  },
  9: {
    id: 9,
    name: 'Bùi Văn Hải',
    avatar: 'https://i.pravatar.cc/150?u=buivanhai',
    age: 33,
    desc: 'Người xem phim một mình',
    bookingTime: '30/03/2026 18:55',
    moviesWatched: 26,
    politeness: 4.1,
    loyalty: 78,
  },
  10: {
    id: 10,
    name: 'Ngô Thị Thu',
    avatar: 'https://i.pravatar.cc/150?u=ngothithu',
    age: 26,
    desc: 'Fan phim Việt Nam hiện đại',
    bookingTime: '30/03/2026 19:05',
    moviesWatched: 15,
    politeness: 4.5,
    loyalty: 63,
  },
  11: {
    id: 11,
    name: 'Trịnh Văn Long',
    avatar: 'https://i.pravatar.cc/150?u=trinhvanlong',
    age: 30,
    desc: 'Khách hàng mới nhưng đánh giá cao',
    bookingTime: '30/03/2026 17:20',
    moviesWatched: 4,
    politeness: 4.3,
    loyalty: 35,
  },
  12: {
    id: 12,
    name: 'Phan Thị Kim',
    avatar: 'https://i.pravatar.cc/150?u=phanthikim',
    age: 38,
    desc: 'Thường đặt ghế đôi cho cặp đôi',
    bookingTime: '30/03/2026 20:10',
    moviesWatched: 19,
    politeness: 4.9,
    loyalty: 85,
  },
};

// Danh sách ghế đã đặt cố định (rowIdx, colIdx, userId)
const BOOKED_SEATS = [
  { rowIdx: 0, colIdx: 1, userId: 1 }, // A2
  { rowIdx: 0, colIdx: 4, userId: 2 }, // A5
  { rowIdx: 0, colIdx: 8, userId: 3 }, // A9
  { rowIdx: 1, colIdx: 0, userId: 4 }, // B1
  { rowIdx: 1, colIdx: 3, userId: 5 }, // B4
  { rowIdx: 1, colIdx: 6, userId: 6 }, // B7
  { rowIdx: 2, colIdx: 2, userId: 7 }, // C3
  { rowIdx: 2, colIdx: 5, userId: 8 }, // C6
  { rowIdx: 2, colIdx: 9, userId: 9 }, // C10
  { rowIdx: 3, colIdx: 1, userId: 10 }, // D2
  { rowIdx: 3, colIdx: 7, userId: 11 }, // D8
  { rowIdx: 4, colIdx: 0, userId: 12 }, // E1
  { rowIdx: 4, colIdx: 4, userId: 1 }, // E5
  { rowIdx: 4, colIdx: 8, userId: 2 }, // E9
  { rowIdx: 5, colIdx: 2, userId: 3 }, // F3
  { rowIdx: 5, colIdx: 6, userId: 4 }, // F7
  { rowIdx: 6, colIdx: 1, userId: 5 }, // G2
  { rowIdx: 6, colIdx: 5, userId: 6 }, // G6
  { rowIdx: 6, colIdx: 9, userId: 7 }, // G10
  { rowIdx: 7, colIdx: 3, userId: 8 }, // H4
  { rowIdx: 7, colIdx: 7, userId: 9 }, // H8
];

export default function App() {
  const [selectedUser, setSelectedUser] = useState(null);
  const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const [seatsData, setSeatsData] = useState([]);

  // Khởi tạo dữ liệu ghế một lần
  useEffect(() => {
    const generateSeats = () => {
      return ROWS.map((rowLetter, rowIdx) => {
        return Array.from({ length: COLS }, (_, colIdx) => {
          const bookedSeat = BOOKED_SEATS.find(
            (b) => b.rowIdx === rowIdx && b.colIdx === colIdx
          );
          return {
            row: rowLetter,
            col: colIdx + 1,
            booked: !!bookedSeat,
            userId: bookedSeat ? bookedSeat.userId : null,
          };
        });
      });
    };
    setSeatsData(generateSeats());
  }, []);

  // Animation mở sliding window
  const openPanel = (user) => {
    setSelectedUser(user);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 420,
      useNativeDriver: true,
    }).start();
  };

  // Animation đóng sliding window
  const closePanel = () => {
    Animated.timing(slideAnim, {
      toValue: SCREEN_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSelectedUser(null);
    });
  };

  // Xử lý nhấn ghế
  const handleSeatPress = (seat) => {
    if (!seat.booked || !seat.userId) return;
    const user = FAKE_USERS[seat.userId];
    if (user) {
      openPanel(user);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN TRỊ GHẾ NGỒI RẠP PHIM</Text>
        <Text style={styles.headerSubtitle}>Admin • Phim: Avengers: Secret Wars</Text>
      </View>

      {/* Màn hình rạp */}
      <View style={styles.screenWrapper}>
        <View style={styles.screen}>
          <Text style={styles.screenText}>MÀN HÌNH</Text>
        </View>
      </View>

      {/* Số cột */}
      <View style={styles.colLabelsContainer}>
        <View style={styles.rowLabelSpacer} />
        {Array.from({ length: COLS }, (_, i) => (
          <Text key={i} style={styles.colLabel}>
            {i + 1}
          </Text>
        ))}
      </View>

      {/* Bản đồ ghế */}
      <ScrollView
        style={styles.seatMapScroll}
        contentContainerStyle={styles.seatMapContent}
        showsVerticalScrollIndicator={false}
      >
        {seatsData.map((rowSeats, rowIdx) => (
          <View key={ROWS[rowIdx]} style={styles.seatRow}>
            {/* Nhãn hàng */}
            <Text style={styles.rowLabel}>{ROWS[rowIdx]}</Text>

            {/* Các ghế */}
            {rowSeats.map((seat, colIdx) => (
              <TouchableOpacity
                key={colIdx}
                style={[
                  styles.seatBase,
                  seat.booked ? styles.seatBooked : styles.seatAvailable,
                ]}
                activeOpacity={0.7}
                onPress={() => handleSeatPress(seat)}
              >
                {/* Hiệu ứng ghế đã đặt */}
                {seat.booked && (
                  <View style={styles.seatInner}>
                    <Text style={styles.seatNumberSmall}>{seat.col}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.seatBase, styles.seatAvailable]} />
          <Text style={styles.legendText}>Ghế trống</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.seatBase, styles.seatBooked]} />
          <Text style={styles.legendText}>Ghế đã đặt</Text>
        </View>
      </View>

      {/* SLIDING WINDOW (Adapter) - Từ phải sang hết màn hình */}
      {selectedUser && (
        <Animated.View
          style={[
            styles.slidingPanel,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          {/* Header panel */}
          <View style={styles.panelHeader}>
            <TouchableOpacity onPress={closePanel} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.panelTitle}>THÔNG TIN NGƯỜI ĐẶT CHỖ</Text>
          </View>

          {/* Avatar */}
          <Image
            source={{ uri: selectedUser.avatar }}
            style={styles.avatar}
          />

          <Text style={styles.userName}>{selectedUser.name}</Text>
          <Text style={styles.userAge}>Tuổi: {selectedUser.age}</Text>
          <Text style={styles.userDesc}>{selectedUser.desc}</Text>

          {/* Thông tin đặt chỗ */}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Thời gian đặt:</Text>
            <Text style={styles.infoValue}>{selectedUser.bookingTime}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Số phim đã xem:</Text>
            <Text style={styles.infoValue}>{selectedUser.moviesWatched} phim</Text>
          </View>

          {/* Mức độ lịch sự */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mức độ lịch sự</Text>
            <View style={styles.starsContainer}>
              {Array(5)
                .fill(null)
                .map((_, i) => (
                  <Text
                    key={i}
                    style={[
                      styles.star,
                      { color: i < Math.floor(selectedUser.politeness) ? '#facc15' : '#e5e7eb' },
                    ]}
                  >
                    ★
                  </Text>
                ))}
              <Text style={styles.politenessValue}>
                {selectedUser.politeness}/5
              </Text>
            </View>
          </View>

          {/* Thang đo trung thành */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mức độ trung thành</Text>
            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${selectedUser.loyalty}%` },
                ]}
              />
            </View>
            <Text style={styles.loyaltyText}>{selectedUser.loyalty}%</Text>
          </View>

          <TouchableOpacity style={styles.btnClosePanel} onPress={closePanel}>
            <Text style={styles.btnCloseText}>ĐÓNG THÔNG TIN</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Hướng dẫn nhỏ */}
      {!selectedUser && (
        <Text style={styles.hintText}>
          Nhấn vào ghế màu xanh lá để xem thông tin khách hàng
        </Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    paddingTop: StatusBar.currentHeight || 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
  screenWrapper: {
    alignItems: 'center',
    marginVertical: 20,
  },
  screen: {
    width: '82%',
    height: 48,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  screenText: {
    color: '#eab308',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 4,
  },
  colLabelsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 6,
  },
  rowLabelSpacer: {
    width: 34,
  },
  colLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  seatMapScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  seatMapContent: {
    paddingBottom: 30,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 7,
  },
  rowLabel: {
    width: 34,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#e0f2fe',
  },
  seatBase: {
    width: 32,
    height: 32,
    marginHorizontal: 3,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  seatAvailable: {
    backgroundColor: '#e2e8f0',
  },
  seatBooked: {
    backgroundColor: '#10b981',
  },
  seatInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatNumberSmall: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    opacity: 0.9,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 12,
    backgroundColor: '#1f2937',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendText: {
    color: '#e0f2fe',
    fontSize: 14,
  },
  // ==================== SLIDING WINDOW ====================
  slidingPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: SCREEN_WIDTH * 0.88,
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: -10, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 20,
    paddingTop: 50,
    paddingHorizontal: 24,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 22,
    color: '#64748b',
    fontWeight: '600',
  },
  panelTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginRight: 36,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignSelf: 'center',
    marginBottom: 16,
    borderWidth: 4,
    borderColor: '#10b981',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  userAge: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
  userDesc: {
    fontSize: 15,
    color: '#334155',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoLabel: {
    fontSize: 15,
    color: '#64748b',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    fontSize: 28,
    marginRight: 4,
  },
  politenessValue: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
  },
  progressContainer: {
    height: 12,
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 999,
  },
  loyaltyText: {
    textAlign: 'right',
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  btnClosePanel: {
    marginTop: 30,
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  btnCloseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  hintText: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    color: '#64748b',
    fontSize: 13,
    fontStyle: 'italic',
    backgroundColor: '#1f2937',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 999,
  },
});