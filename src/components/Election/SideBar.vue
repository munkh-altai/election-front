<template>
  <div class=" w-full px-2 overflow-y-auto">

    <div class="">
      <div v-if="!onlyOronNutag || selectionType === 'section-ub'">


        <a-tabs default-active-key="1" class="h-full " size="small">
          <a-tab-pane key="1" tab="Суурь өнгө">

            <highcharts ref="highcharts" :options="chartOptionsBase"
                        class=" "></highcharts>

          </a-tab-pane>
          <a-tab-pane key="2" tab="Сошиал өнгө">

            <highcharts :constructor-type="'chart'" ref="highcharts2" :options="chartOptionsSocial"
                        class=" items-center justify-content-center"></highcharts>

          </a-tab-pane>

          <a-tab-pane key="3" tab="Бүгд">

            <highcharts :constructor-type="'chart'" ref="highcharts3" :options="chartOptionsAll"
                        class=" items-center justify-content-center"></highcharts>

          </a-tab-pane>
          <a-tab-pane key="4" tab="Тоон мэдээлэл">
            <div class="w-full h-full overflow-auto">
              <a-table :columns="columns" :data-source="tableData" :pagination="false"/>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
      <div v-if="onlyOronNutag && selectionType !== 'section-ub'">
        <a-tabs default-active-key="1" class="h-full " size="small">
          <a-tab-pane key="1" tab="Суурь өнгө">

            <highcharts ref="highcharts" :options="chartOptionsBase"
                        class=" "></highcharts>

          </a-tab-pane>


          <a-tab-pane key="3" tab="Бүгд">

            <highcharts :constructor-type="'chart'" ref="highcharts3" :options="chartOptionsAll"
                        class=" items-center justify-content-center"></highcharts>

          </a-tab-pane>

        </a-tabs>
        <a-tabs default-active-key="1" class="h-full " size="small">

          <a-tab-pane key="2" tab="Сошиал өнгө">

            <highcharts :constructor-type="'chart'" ref="highcharts2" :options="chartOptionsSocial"
                        class=" items-center justify-content-center"></highcharts>

          </a-tab-pane>


          <a-tab-pane key="4" tab="Тоон мэдээлэл">
            <div class="w-full h-full overflow-auto">
              <a-table :columns="columns" :data-source="tableData" :pagination="false"/>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </div>

    <a-modal v-model:open="isModalVisible" title="МАН Дэмэжигчид" @ok="handleOk" :footer="null" @cancel="handleCancel"
             width="1000px">
      <p>МАН Дэмэжигчид...</p>
    </a-modal>
  </div>
</template>

<script>
import {ref, watchEffect, watch} from 'vue';
import Highcharts from 'highcharts'
import {electionData} from "~/store/useSiteSettings";
import {Chart} from 'highcharts-vue';
import {getNumber, getFloat} from '~/utils/number';

function getData(dataGroups, dataTypes, data) {
  const series = [];
  // Define the order of series manually for stacking
  const seriesOrder = [
    'cnt_base_saaral',
    'cnt_base_busad',
    'cnt_base_blue',
    'cnt_base_red',
    'manMembers',
    'cnt_sc_busad',
    'cnt_sc_blue',
    'cnt_sc_red',
  ];

  // Loop through the defined order instead of dataGroups
  seriesOrder.forEach(key => {
    const type = dataTypes[key];
    if (type) {
      const seriesData = data.map(item => item[key]);
      series.push({
        name: type.name,
        data: seriesData,
        color: type.color,
        stack: type.group,
        id: key,
        visible: key !== 'cnt_base_saaral',
        // linkedTo: type.linkedTo,
        // pointPlacement: type.group === 'social' ? 0.08 : type.group === 'manMembers' ? 0.05 : 0,
        dataLabels: {
          enabled: key === 'cnt_base_red' || key === 'cnt_base_blue' || key === 'manMembers' || key === 'cnt_sc_red',
          style: {
            textOutline: 'none',
            color: "#ffffff"
          }
        }
      });
    }
  });

  return series;
}

function generateRandomData(rows, selectionType, features, selectedFeature) {
  const data = [];
  rows.forEach(row => {

    let label = `${row.zone_id}-р бүс`
    let duureg = undefined;

    if (selectionType === "section") {

      const findex = features.findIndex(f => f.properties.id === row.aimag_id.toString());
      if (findex >= 0) {
        label = `${features[findex].properties.name_MN} аймаг`
      } else {
        label = `${row.aimag_id} аймаг`
      }
    } else if (selectionType === "province") {
      const findex = features.findIndex(f => f.properties.id === row.soum_id.toString());
      if (findex >= 0) {
        label = `${features[findex].properties.name_MN} сум`
      } else {
        label = `${row.soum_id} сум`
      }
    } else if (selectionType === "section-ub" && features) {

      const findex = features.findIndex(f => f.properties.id === row.aimag_id.toString());
      if (findex >= 0) {
        if (selectedFeature.section === "10" || selectedFeature.section === "13") {


          if (features[findex].properties.name_desc === "Сүхбаатар") {
            duureg = "СБ"
          } else if (features[findex].properties.name_desc === "Чингэлтэй") {
            duureg = "ЧИ"
          } else if (features[findex].properties.name_desc === "Багануур") {
            duureg = "Багануур"
          } else if (features[findex].properties.name_desc === "Багахангай") {
            duureg = "Багахангай"
          } else if (features[findex].properties.name_desc === "Налайх") {
            duureg = "Налайх"
          } else {
            duureg = undefined
          }

          label = `${duureg ? duureg + ' ' : ''}${features[findex].properties.name}`
        } else {
          label = `${features[findex].properties.name}`
        }

      } else {
        label = `${row.aimag_id} дүүрэг`
      }


    }


    data.push({
      id: row.zone_id,
      zone_id: row.zone_id,
      // zone: `${row.zone_id}-р бүс: ${getNumber(row.cnt_pupil)}`,
      zone: label,
      cnt_base_red: row.cnt_base_red,
      cnt_base_blue: row.cnt_base_blue,
      cnt_base_busad: row.cnt_base_busad,
      cnt_base_saaral: row.cnt_pupil - (row.cnt_base_red + row.cnt_base_blue + row.cnt_base_busad),
      manMembers: row.cnt_manmember,
      cnt_sc_red: row.cnt_sc_red,
      cnt_sc_blue: row.cnt_od_blue,
      cnt_sc_busad: row.cnt_od_blue
    });
  });
  return data;
}




export default {
  name: 'SideBar',

  components: {
    highcharts: Chart
  },
  props: {
    onlyOronNutag: Boolean,
    selectionType: String,
    selectionFeatures: Array,
    selectionFeature: Object,
  },
  setup(props) {
    const numberFormatter = new Intl.NumberFormat('en-US');
    const columns = ref([
      {title: 'Бүс   ', dataIndex: 'zone', key: 'zone', minWidth: 100},
      {
        title: 'МАН',
        dataIndex: 'cnt_base_red',
        key: 'cnt_base_red',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'АН',
        dataIndex: 'cnt_base_blue',
        key: 'cnt_base_blue',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'Бусад',
        dataIndex: 'cnt_base_busad',
        key: 'cnt_base_busad',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'Саарал',
        dataIndex: 'cnt_base_saaral',
        key: 'cnt_base_saaral',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'МАН гишүүд',
        dataIndex: 'manMembers',
        key: 'manMembers',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'Сошиал МАН',
        dataIndex: 'cnt_sc_red',
        key: 'cnt_sc_red',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'Сошиал АН',
        dataIndex: 'cnt_sc_blue',
        key: 'cnt_sc_blue',
        customRender: ({text}) => numberFormatter.format(text)
      },
      {
        title: 'Сошиал Бусад',
        dataIndex: 'cnt_sc_busad',
        key: 'cnt_sc_busad',
        customRender: ({text}) => numberFormatter.format(text)
      }
    ]);

    const isModalVisible = ref(false);
    // Function to handle the modal close
    const handleOk = () => {
      isModalVisible.value = false;
    };

    // Function to handle the modal cancel
    const handleCancel = () => {
      isModalVisible.value = false;
    };

    const dataGroups = ["base", "manMembers", "social"];
    const dataTypesBase = {
      cnt_base_red: {
        name: 'МАН',
        color: 'rgba(255, 74, 67, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_blue: {
        name: 'АН',
        color: 'rgba(26, 106, 255, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_busad: {
        name: 'Бусад',
        color: 'rgba(116, 59, 168, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_saaral: {
        name: 'Саарал',
        color: 'rgba(117, 115, 118, 1)',
        group: 'base',
        linkedTo: undefined
      },
      // manMembers: {
      //   name: 'МАН гишүүд',
      //   color: 'rgb(225,55,48)',
      //   group: 'manMembers',
      //   linkedTo: 'cnt_base_red'
      // },
      // cnt_sc_red: {
      //   name: 'Сошиал МАН',
      //   color: 'rgba(198,27,20,0.5)',
      //   group: 'social',
      //   linkedTo: 'cnt_base_red'
      // },
      // cnt_sc_blue: {
      //   name: 'Сошиал АН',
      //   color: 'rgba(26, 106, 255, 0.5)',
      //   group: 'social',
      //   linkedTo: 'cnt_base_blue'
      // },
      // cnt_sc_busad: {
      //   name: 'Сошиал Бусад',
      //   color: 'rgba(116, 59, 168, 0.5)',
      //   group: 'social',
      //   linkedTo: 'cnt_base_busad'
      // },
    };
    const dataTypesAll = {
      cnt_base_red: {
        name: 'МАН',
        color: 'rgba(255, 74, 67, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_blue: {
        name: 'АН',
        color: 'rgba(26, 106, 255, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_busad: {
        name: 'Бусад',
        color: 'rgba(116, 59, 168, 1)',
        group: 'base',
        linkedTo: undefined
      },
      cnt_base_saaral: {
        name: 'Саарал',
        color: 'rgba(117, 115, 118, 1)',
        group: 'base',
        linkedTo: undefined
      },
      manMembers: {
        name: 'МАН гишүүд',
        color: 'rgb(225,55,48)',
        group: 'manMembers',
        linkedTo: 'cnt_base_red'
      },
      cnt_sc_red: {
        name: 'Сошиал МАН',
        color: 'rgba(198,27,20,0.5)',
        group: 'social',
        linkedTo: 'cnt_base_red'
      },
      cnt_sc_blue: {
        name: 'Сошиал АН',
        color: 'rgba(26, 106, 255, 0.5)',
        group: 'social',
        linkedTo: 'cnt_base_blue'
      },
      cnt_sc_busad: {
        name: 'Сошиал Бусад',
        color: 'rgba(116, 59, 168, 0.5)',
        group: 'social',
        linkedTo: 'cnt_base_busad'
      },
    };
    const dataTypesSocial = {

      cnt_sc_red: {
        name: 'Сошиал МАН',
        color: 'rgba(255, 74, 67, 1)',
        group: 'social',
        linkedTo: 'cnt_base_red'
      },
      cnt_sc_blue: {
        name: 'Сошиал АН',
        color: 'rgba(26, 106, 255, 1)',
        group: 'social',
        linkedTo: 'cnt_base_blue'
      },
      cnt_sc_busad: {
        name: 'Сошиал Бусад',
        color: 'rgba(116, 59, 168, 1)',
        group: 'social',
        linkedTo: 'cnt_base_busad'
      },
    };

    const numberOfSection = props.onlyOronNutag ? 7 : 13;

    let data = [];


    const tableData = ref(data.map(item => ({
      key: item.id,
      ...item
    })));

    const chartDataBase = getData(dataGroups, dataTypesBase, data);
    const chartDataSocial = getData(dataGroups, dataTypesSocial, data);
    const chartDataAll = getData(dataGroups, dataTypesAll, data);


    const chartOptionsAll = ref({
      chart: {
        type: 'bar',
        height: 75.8 * numberOfSection,
        events: {
          load: function () {
            const chart = this;
            // Attach click event to 'МАН' series
            chart.series.forEach(series => {
              if (series.name === 'МАН') {
                series.points.forEach(point => {
                  point.graphic.on('click', function () {
                    isModalVisible.value = true;
                  });
                });
              }
            });
          }
        }
      },
      title: {
        text: ''
      },
      xAxis: {
        type: 'category',
        categories: data.map(r => r.zone)
      },

      legend: {
        reversed: true,
        align: 'center', // Aligns the legend in the center
        verticalAlign: 'top', // Positions the legend at the top of the chart
        layout: 'horizontal', // Layout can be 'horizontal' or 'vertical'
        borderWidth: 0, // Optional: adds a border around the legend
        backgroundColor: 'rgba(255,255,255,0.85)', // Optional: background color
        floating: false, // Set true if you want to allow the legend to overlap the chart
        y: -15 // Adjust the vertical offset from the top
      },
      yAxis: {
        min: 0,
        // max: 100,  // Control the maximum value to manage the scale of the yAxis
        title: {
          text: ''
        },
        stackLabels: {
          enabled: true,
          style: {
            textOutline: 'none',
            color: 'black'
          },
          formatter: function () {
            const total = this.total;
            return `${getNumber(total)}`;
          }
        }
      },
      plotOptions: {
        series: {
          stacking: 'normal',
          borderWidth: 0,
          pointPadding: 0.1, // Adjust pointPadding
          groupPadding: 0.05, // Adjust groupPadding
          pointWidth: 20,  // Fix the width of each bar to 20 pixels,
          dataLabels: {
            enabled: true,
            formatter: function () {
              return `${getFloat(this.percentage)}% ${getNumber(this.y)}`;
            },
            style: {
              textOutline: 'none',
              color: '#ffffff'
            }
          }
        }
      },
      tooltip: {
        shared: true,
        headerFormat: '<span style="font-size: 15px">{point.key}</span><br/>',
        formatter: function () {
          const points = this.points;
          const pointFormat = (point) => `<span style="color:${point.color}">\u25CF</span> ${point.series.name}: <b>${getFloat(point.percentage)}%</b> ${getNumber(point.y)}<br/>`;
          let tooltipText = `<span style="font-size: 15px">${this.x}</span><br/>`;
          const seriesOrder = [
            'МАН', 'МАН гишүүд', 'АН', 'Бусад', 'Саарал', 'Сошиал МАН', 'Сошиал АН', 'Сошиал Бусад'
          ];

          // Order points based on custom seriesOrder
          seriesOrder.forEach(seriesName => {
            const point = points.find(p => p.series.name === seriesName);
            if (point) {
              tooltipText += pointFormat(point);
            }
          });

          return tooltipText;
        },
        useHTML: true
      },
      series: chartDataAll
    });

    const chartOptionsBase = ref({
      chart: {
        type: 'bar',
        height: (props.onlyOronNutag ? 50 : 30) * numberOfSection,
        events: {
          load: function () {
            const chart = this;
            // Attach click event to 'МАН' series
            chart.series.forEach(series => {
              if (series.name === 'МАН') {
                series.points.forEach(point => {
                  point.graphic.on('click', function () {
                    isModalVisible.value = true;
                  });
                });
              }
            });
          }
        }
      },
      title: {
        text: ''
      },
      xAxis: {
        type: 'category',
        categories: data.map(r => r.zone)
      },

      legend: {
        reversed: true,
        align: 'center', // Aligns the legend in the center
        verticalAlign: 'top', // Positions the legend at the top of the chart
        layout: 'horizontal', // Layout can be 'horizontal' or 'vertical'
        borderWidth: 0, // Optional: adds a border around the legend
        backgroundColor: 'rgba(255,255,255,0.85)', // Optional: background color
        floating: false, // Set true if you want to allow the legend to overlap the chart
        y: -15 // Adjust the vertical offset from the top
      },
      yAxis: {
        min: 0,
        // max: 100,  // Control the maximum value to manage the scale of the yAxis
        title: {
          text: ''
        },
        stackLabels: {
          enabled: true,
          style: {
            textOutline: 'none',
            color: 'black'
          },
          formatter: function () {
            const total = this.total;
            return `${getNumber(total)}`;
          }
        }
      },
      plotOptions: {
        series: {
          stacking: 'normal',
          borderWidth: 0,
          pointPadding: 0.1, // Adjust pointPadding
          groupPadding: 0.05, // Adjust groupPadding
          pointWidth: 20,  // Fix the width of each bar to 20 pixels,
          dataLabels: {
            enabled: true,
            formatter: function () {
              return `${getFloat(this.percentage)}% ${getNumber(this.y)}`;
            },
            style: {
              textOutline: 'none',
              color: '#ffffff'
            }
          }
        }
      },
      tooltip: {
        shared: true,
        headerFormat: '<span style="font-size: 15px">{point.key}</span><br/>',
        formatter: function () {
          const points = this.points;
          const pointFormat = (point) => `<span style="color:${point.color}">\u25CF</span> ${point.series.name}: <b>${getFloat(point.percentage)}%</b> ${getNumber(point.y)}<br/>`;
          let tooltipText = `<span style="font-size: 15px">${this.x}</span><br/>`;
          const seriesOrder = [
            'МАН', 'МАН гишүүд', 'АН', 'Бусад', 'Саарал', 'Сошиал МАН', 'Сошиал АН', 'Сошиал Бусад'
          ];

          // Order points based on custom seriesOrder
          seriesOrder.forEach(seriesName => {
            const point = points.find(p => p.series.name === seriesName);
            if (point) {
              tooltipText += pointFormat(point);
            }
          });

          return tooltipText;
        },
        useHTML: true
      },
      series: chartDataBase
    });

    const chartOptionsSocial = ref({
      chart: {
        type: 'bar',
        height: (props.onlyOronNutag ? 50 : 30) * numberOfSection,
        events: {
          load: function () {
            const chart = this;
            // Attach click event to 'МАН' series
            chart.series.forEach(series => {
              if (series.name === 'МАН') {
                series.points.forEach(point => {
                  point.graphic.on('click', function () {
                    isModalVisible.value = true;
                  });
                });
              }
            });
          }
        }
      },
      title: {
        text: ''
      },
      xAxis: {
        type: 'category',
        categories: data.map(r => r.zone)
      },

      legend: {
        reversed: true,
        align: 'center', // Aligns the legend in the center
        verticalAlign: 'top', // Positions the legend at the top of the chart
        layout: 'horizontal', // Layout can be 'horizontal' or 'vertical'
        borderWidth: 0, // Optional: adds a border around the legend
        backgroundColor: 'rgba(255,255,255,0.85)', // Optional: background color
        floating: false, // Set true if you want to allow the legend to overlap the chart
        y: -15 // Adjust the vertical offset from the top
      },
      yAxis: {
        min: 0,
        // max: 100,  // Control the maximum value to manage the scale of the yAxis
        title: {
          text: ''
        },
        // stackLabels: {
        //   enabled: true,
        //   style: {
        //     textOutline: 'none',
        //     color: 'black'
        //   },
        //   formatter: function () {
        //     const total = this.total;
        //     return `${getNumber(total)}`;
        //   }
        // }
      },
      plotOptions: {
        series: {
          stacking: 'normal',
          borderWidth: 0,
          pointPadding: 0.1, // Adjust pointPadding
          groupPadding: 0.05, // Adjust groupPadding
          pointWidth: 20,  // Fix the width of each bar to 20 pixels,
          dataLabels: {
            enabled: true,
            formatter: function () {
              // return `${getFloat(this.percentage)}% ${getNumber(this.y)}`;
              return `${getNumber(this.y)}`;
            },
            style: {
              textOutline: 'none',
              color: '#ffffff'
            }
          }
        }
      },
      tooltip: {
        shared: true,
        headerFormat: '<span style="font-size: 15px">{point.key}</span><br/>',
        formatter: function () {
          const points = this.points;
          const pointFormat = (point) => `<span style="color:${point.color}">\u25CF</span> ${point.series.name}: <b>${getFloat(point.percentage)}%</b> ${getNumber(point.y)}<br/>`;
          let tooltipText = `<span style="font-size: 15px">${this.x}</span><br/>`;
          const seriesOrder = [
            'МАН', 'МАН гишүүд', 'АН', 'Бусад', 'Саарал', 'Сошиал МАН', 'Сошиал АН', 'Сошиал Бусад'
          ];

          // Order points based on custom seriesOrder
          seriesOrder.forEach(seriesName => {
            const point = points.find(p => p.series.name === seriesName);
            if (point) {
              tooltipText += pointFormat(point);
            }
          });

          return tooltipText;
        },
        useHTML: true
      },
      series: chartDataSocial
    });

    // This function can be used to refresh data and chart
    const refreshChartData = () => {
      let numberOfItems = props.onlyOronNutag ? 7 : 13;
      // let data = [];


      data = generateRandomData(electionData.value, props.selectionType, props.selectionFeatures, props.selectionFeature);

      tableData.value = data.map(item => ({key: item.id, ...item}));


      let baseHeight = props.onlyOronNutag ? 50 : 30;
      let socialHeight = props.onlyOronNutag ? 50 : 30;
      let allHeight = props.onlyOronNutag ? 50 : 50;

      if(props.selectionType !== "country" && props.selectionFeatures){
        numberOfItems = props.selectionFeatures.length;
        baseHeight = props.selectionFeatures.length >= 10 ? 30 : 50;
        socialHeight = props.selectionFeatures.length >= 10 ? 30 : 50;
        allHeight = props.selectionFeatures.length >= 10 ? 50 : 50;
      }


      chartOptionsBase.value.series = getData(["base", "manMembers", "social"], dataTypesBase, data);
      chartOptionsBase.value.chart.height = baseHeight * numberOfItems;
      chartOptionsBase.value.xAxis.categories = data.map(r => r.zone)

      chartOptionsSocial.value.series = getData(["base", "manMembers", "social"], dataTypesSocial, data);
      chartOptionsSocial.value.chart.height = socialHeight * numberOfItems;
      chartOptionsSocial.value.xAxis.categories = data.map(r => r.zone)

      chartOptionsAll.value.series = getData(["base", "manMembers", "social"], dataTypesAll, data);
      chartOptionsAll.value.chart.height = allHeight * numberOfItems;
      chartOptionsAll.value.xAxis.categories = data.map(r => r.zone)

    };

    watchEffect(() => {
      refreshChartData();
    });


    return {
      isModalVisible,
      handleOk,
      handleCancel,
      columns,
      tableData,
      chartOptionsBase,
      chartOptionsSocial,
      chartOptionsAll,
      electionData
    };
  }
};
</script>

<style scoped>

</style>
