// src/screens/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import { PieChart } from 'react-native-svg-charts';
import { Text as SVGText } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import config from '../config/config';
import styles from '../style/Dashboard';  // ← import du StyleSheet extrait

const { API_NODE } = config;
const allowedClasses = ['glass', 'metal', 'plastic', 'trash'];

type Photo = {
  id: number;
  prediction: string;
  confidence: number;
  gps_name?: string;
};

type GpsDatum = { name: string; count: number };

export default function Dashboard({ route }: { route: any }) {
  const { user } = route.params || {};
  const userId = user.id_user || 0;
  const role = user.role;
  console.log('Dashboard – userId:', userId);
  console.log('Dashboard – userId:', user);

  const [predCounts, setPredCounts] = useState<Record<string, number>>({});
  const [otherCount, setOtherCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [gpsData, setGpsData] = useState<GpsDatum[]>([]);

  useEffect(() => {
    fetch(`${API_NODE}/photos?id_user=${userId}`)
    // Si l’admin, on récupère toutes les photos, sinon seulement celles de l’utilisateur
    const path =
      role === 'admin'
        ? '/photos/all'
        : `/photos?id_user=${userId}`;

    fetch(`${API_NODE}${path}`)
      .then((res) => res.json())
      .then((data: Photo[]) => {
        if (!Array.isArray(data)) {
          console.error('Réponse invalide de l’API :', data);
          return;
        }
        const counts: Record<string, number> = {};
        allowedClasses.forEach((c) => (counts[c] = 0));
        let others = 0;
        const gpsMap: Record<string, number> = {};

        data.forEach((p) => {
          if (allowedClasses.includes(p.prediction)) {
            counts[p.prediction] += 1;
          } else {
            others += 1;
          }
          const name = p.gps_name || 'Inconnu';
          gpsMap[name] = (gpsMap[name] || 0) + 1;
        });

        setPredCounts(counts);
        setOtherCount(others);
        setTotalCount(data.length);
        setGpsData(Object.entries(gpsMap).map(([n, c]) => ({ name: n, count: c })));
      })
      .catch(console.error);
  }, [userId]);

  // Préparation des données pour les deux camemberts…
  const prepareChartData = () => {
    const photoData = Object.entries(predCounts).map(([key, value], i) => ({
      key: `${key}-${i}`,
      value,
      svg: { fill: ['#2196F3', '#9C27B0', '#FF5722', '#009688'][i % 4] },
      label: `${((value / totalCount) * 100 || 0).toFixed(0)}%`,
      legend: key.charAt(0).toUpperCase() + key.slice(1),
      icon: 'circle',
    }));
    photoData.push({
      key: 'others',
      value: otherCount,
      svg: { fill: '#E0E0E0' },
      label: `${((otherCount / totalCount) * 100 || 0).toFixed(0)}%`,
      legend: 'Autres',
      icon: 'help-circle',
    });

    const gpsDataFormatted = gpsData.map((item, idx) => {
      const percent = ((item.count / totalCount) * 100 || 0).toFixed(0);
      const colors = ['#4CAF50', '#FFC107', '#03A9F4', '#E91E63', '#FF9800', '#795548'];
      return {
        key: item.name,
        value: item.count,
        svg: { fill: colors[idx % colors.length] },
        label: `${percent}%`,
        legend: item.name,
      };
    });

    return { photoData, gpsDataFormatted };
  };

  const { photoData: chartDataPhotos, gpsDataFormatted: chartDataGps } = prepareChartData();

  const Labels = ({ slices }: any) =>
    slices.map((slice: any, index: number) => {
      const { pieCentroid, data } = slice;
      return (
        <SVGText
          key={index}
          x={pieCentroid[0]}
          y={pieCentroid[1]}
          fill="black"
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize={12}
          fontWeight="bold"
        >
          {data.label}
        </SVGText>
      );
    });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Répartition des prédictions</Text>
        <View style={styles.chartWrapper}>
          <View style={styles.chartAndLegend}>
            <PieChart
              style={{ height: 200, width: 200 }}
              data={chartDataPhotos}
              innerRadius={60}
              outerRadius={90}
              labelRadius={110}
            >
              <Labels />
            </PieChart>
            <View style={styles.legend}>
              {chartDataPhotos.map((item) => (
                <View key={item.key} style={styles.legendItem}>
                  <Icon name={item.icon} size={18} color={item.svg.fill} style={styles.icon} />
                  <Text style={styles.legendText}>{item.legend}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <Text style={styles.title}>Répartition par lieu</Text>
        <View style={styles.chartWrapper}>
          <View style={styles.chartAndLegend}>
            <PieChart
              style={{ height: 200, width: 200 }}
              data={chartDataGps}
              innerRadius={60}
              outerRadius={90}
              labelRadius={110}
            >
              <Labels />
            </PieChart>
            <View style={styles.legend}>
              {chartDataGps.map((item) => (
                <View key={item.key} style={styles.legendItem}>
                  <View style={[styles.colorDot, { backgroundColor: item.svg.fill }]} />
                  <Text style={styles.legendText}>{item.legend}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
