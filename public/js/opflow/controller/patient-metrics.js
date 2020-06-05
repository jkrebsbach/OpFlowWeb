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
            $('#new-answer-modal').on('click', '#save-new-answer-btn', insertPatientAnswer);

            $('#metric-content-pnl').on('click', '.delete-question', deletePatientMetric);
            $('#metric-content-pnl').on('click', '.edit-question', showEditRow);
            $('#metric-content-pnl').on('click', '.add-answer', insertAnswer);

            $('#metric-content-pnl').on('click', '.delete-answer', deleteAnswer);
            $('#metric-content-pnl').on('click', '.edit-answer', showEditRow);

            $('#metric-content-pnl').on('click', '.save-question', editQuestion);
            $('#metric-content-pnl').on('click', '.save-answer', editAnswer);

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

            var metricId = $(this).closest('tr').data('id');
            $('#please-wait-modal').modal('show');
            patientMetric.deletePatientMetric(metricId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var showEditRow = function (e) {
            e.preventDefault();

            var $readRow = $(this).closest('tr');
            var $editRow = $readRow.next();

            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var insertAnswer = function (e) {
            e.preventDefault();

            var metricId = $(this).closest('tr').data('id');
            $('#save-new-answer-btn').data('metric', metricId);

            $('#new-patient-metric-answer').val('');
            $('#new-answer-modal').modal('show');
        };

        var deleteAnswer = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this answer?');
            if (!proceed)
                return;

            var answerId = $(this).closest('tr').data('id');
            $('#please-wait-modal').modal('show');
            patientMetric.deletePatientMetricAnswer(answerId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editQuestion = function () {
            var metricId = $(this).closest('tr').data('id');
            var question = $(this).closest('tr').find('.question-text').val();

            $('#please-wait-modal').modal('show');
            patientMetric.updatePatientMetric(metricId, question, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editAnswer = function () {
            var answerId = $(this).closest('tr').data('id');
            var answer = $(this).closest('tr').find('.answer-text').val();

            $('#please-wait-modal').modal('show');
            patientMetric.updatePatientMetricAnswer(answerId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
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

        var insertPatientAnswer = function () {
            var metricId = $(this).data('metric');
            var answer = $('#new-patient-metric-answer').val();

            $('#new-answer-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            patientMetric.insertPatientMetricAnswer(metricId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });