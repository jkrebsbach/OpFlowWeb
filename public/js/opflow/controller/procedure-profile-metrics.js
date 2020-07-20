/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/procedure-profile-metrics',
    'text!opflow/view/procedure-profile-metrics/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, procedureProfileMetric, listTemplate) {
        /**
         * Initialize the page.
         * @return void
         */

        var _metricType;
        var compiledList = hbr.compile(listTemplate);

        var _metrics;
        
        var init = function () {
            _metricType = window.getParameterByName('type');
            if (_metricType == null)
                metricType = 'PAT';

            $('.content-app-heading').on('click', '#new-metric-btn', showCreateMetric);
            $('#new-metric-modal').on('click', '#save-new-metric-btn', insertProfileMetric);
            $('#new-answer-modal').on('click', '#save-new-answer-btn', insertProfileAnswer);

            $('#metric-content-pnl').on('click', '.delete-question', deleteProfileMetric);
            $('#metric-content-pnl').on('click', '.edit-question', showEditRow);
            $('#metric-content-pnl').on('click', '.add-answer', insertAnswer);

            $('#metric-content-pnl').on('click', '.delete-answer', deleteAnswer);
            $('#metric-content-pnl').on('click', '.edit-answer', showEditRow);

            $('#metric-content-pnl').on('click', '.save-question', editQuestion);
            $('#metric-content-pnl').on('click', '.save-answer', editAnswer);

            $('#metric-content-pnl').on('change', '.parent-metric', parentMetricChanged);

            if (_metricType == 'PROC')
                $('#new-metric-btn').text('New Procedure Metric');
            else
                $('#new-metric-btn').text('New Patient Metric');

            refreshPage();
        };

        var refreshPage = function () {
            procedureProfileMetric.getMetrics(_metricType, function (data) {
                $('#metric-content-pnl').html(compiledList(data));

                _metrics = data;

                $.each($('.metric-edit-row'), function (idx, dom) {
                    var $metric = $(dom);
                    var $parent = $metric.find('.parent-metric');

                    var parentMetricId = $parent.data('original-value');
                    if (parentMetricId != '') {
                        $parent.val(parentMetricId);
                        loadParentAnswers($parent);
                    }
                });
            });
        };

        var parentMetricChanged = function (e) {
            var $parent = $(this);
            loadParentAnswers($parent);
        };

        var loadParentAnswers = function ($parent) {
            var $metric = $parent.closest('.edit-row');
            var $parentAnswer = $metric.find('.parent-metric-answer');

            var metricId = $parent.val();
            if (metricId != '') metricId = parseInt(metricId);

            var metric = _.find(_metrics, { ProcedureProfileMetricID: metricId });
            $parentAnswer.empty();
            $parentAnswer.append(new Option('N/A', ''));

            if (metric != null) {
                $.each(metric.Answers, function (idx, ans) {
                    $parentAnswer.append(new Option(ans.AnswerText, ans.ProcedureProfileMetricAnswerID));
                });
            }

            if ($parentAnswer.data('original-value') != null)
                $parentAnswer.val($parentAnswer.data('original-value'));
        };

        var deleteProfileMetric = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this question?');
            if (!proceed)
                return;

            var metricId = $(this).closest('tr').data('id');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.deleteProfileMetric(metricId, function (data) {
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
            procedureProfileMetric.deleteProfileMetricAnswer(answerId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editQuestion = function () {
            var $metric = $(this).closest('.edit-row');
            var metricId = $metric.data('id');
            var question = $metric.find('.question-text').val();
            var parentMetricId = $metric.find('.parent-metric').val();
            var parentAnswerId = $metric.find('.parent-metric-answer').val();

            $('#please-wait-modal').modal('show');
            procedureProfileMetric.updateProfileMetric(metricId, question, parentMetricId, parentAnswerId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editAnswer = function () {
            var answerId = $(this).closest('tr').data('id');
            var answer = $(this).closest('tr').find('.answer-text').val();

            $('#please-wait-modal').modal('show');
            procedureProfileMetric.updateProfileMetricAnswer(answerId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var showCreateMetric = function () {
            $('#new-patient-metric-question').val('');
            $('#new-metric-modal').modal('show');
        };

        var insertProfileMetric = function () {
            var question = $('#new-patient-metric-question').val();

            $('#new-metric-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.insertProfileMetric(_metricType, question, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var insertProfileAnswer = function () {
            var metricId = $(this).data('metric');
            var answer = $('#new-patient-metric-answer').val();

            $('#new-answer-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.insertProfileMetricAnswer(metricId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });