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
            $('.content-app-heading').on('click', '#new-metric-btn', showCreateMetric);
            $('#new-metric-modal').on('click', '#save-new-metric-btn', insertPatientMetric);

            $('#metric-content-pnl').on('click', '.delete-question', deletePatientMetric);
            $('#metric-content-pnl').on('click', '.edit-question', editPatientMetric);
            $('#metric-content-pnl').on('click', '.add-answer', insertAnswer);

            $('#metric-content-pnl').on('click', '.delete-answer', deleteAnswer);
            $('#metric-content-pnl').on('click', '.edit-answer', editAnswer);

            refreshPage();
        };

        var refreshPage = function () {
            patientMetric.getMetrics(function (data) {
                $('#metric-content-pnl').html(compiledList(data));

                $('.select2').select2({ width: '400px' });
            });
        };

        var deletePatientMetric = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this question?');
            if (!proceed)
                return;
        };

        var editPatientMetric = function (e) {
            e.preventDefault();
        };

        var insertAnswer = function (e) {
            e.preventDefault();
        };

        var deleteAnswer = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this answer?');
            if (!proceed)
                return;
        };

        var editAnswer = function (e) {
            e.preventDefault();
        };

        var showCreateMetric = function () {
            $('#new-patient-metric-question').val('');
            $('#new-metric-modal').modal('show');
        };

        var insertPatientMetric = function () {
            var question = $('#new-patient-metric-question').val();

            $('#new-metric-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            patientMetric.insertPatientMetric(question, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });