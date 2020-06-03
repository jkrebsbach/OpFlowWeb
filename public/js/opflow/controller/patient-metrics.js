/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'select2',
    'opflow/model/patient-metrics',
    'text!opflow/view/patient-metrics/list.html'],
    function ($, hbr, moment, datepicker, select2, patientMetric, listTemplate) {
        /**
         * Initialize the page.
         * @return void
         */

        var compiledList = hbr.compile(listTemplate);
        
        var init = function () {
            $('#tray-modal-pnl').on('click', '#add-profile-btn', loadTraySummary);

            refreshPage();
        };

        var refreshPage = function () {
            patientMetric.getMetrics(function (data) {
                $('#metric-content-pnl').html(compiledList(data));

                $('.select2').select2({ width: '400px' });
            });
        };

        var loadTraySummary = function () {
            var trayId = $('#tray').val();

            item.getTrayAdminDetail(trayId, function (data) {
                $('#tray-content-pnl').html(compiledList(data));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });