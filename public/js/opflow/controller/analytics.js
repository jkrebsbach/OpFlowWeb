/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'moment',
    'chartjs',
    'select2',
    'opflow/model/analytics',
    'text!opflow/view/analytics/tray-rationalization-template.html',
    'text!opflow/view/analytics/report-template.html'
], function(
    $,
    hbr,
    lodash,
    moment,
    chartjs,
    select2,
    analytics,
    trayRationalizationTemplate,
    reportTemplate
) {
    
    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    var compiledReportTemplate = hbr.compile(reportTemplate);
            
    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        refreshPage();
    };

    var refreshPage = function() {
        analytics.getReports(function(data) {
            $('#report-content').html(compiledReportTemplate(data));

            var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            $trayRationalization.html(compiledTrayRationalization(data.Parameters));
            $trayRationalization.find('.select2').select2({ width: '400px' })
                .on('change', renderTrayRationalization);

            renderTrayRationalization();
        });
    };

    var renderTrayRationalization = function() {
        var specialtyId = $('.rationalization-specialty').val();
        var surgeonId = $('.rationalization-surgeon').val();
        var trayId = $('.rationalization-tray').val();

        analytics.trayRationalization(specialtyId, surgeonId, trayId, function(data) {
            var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            
            var ctx = $trayRationalization.find('canvas')[0].getContext('2d');
            var barChartData = new Chart(ctx,
                {
                    labels: data.Trays,
                    datasets: [
                        {
                            label: 'Case Count',
                            data: data.CaseCount
                        },
                        {
                            label: 'Max of Instrument Count',
                            data: data.InstrumentCount
                        },
                        {
                            label: 'Average of Usage Quantity',
                            data: data.UsageQuantity
                        }]
                });

            var barChart = new Chart(ctx,
                {
                    type: 'horizontalBar',
                    data: barChartData
                });
        });
    };
    
    init();

    // Public API
    return {};

});