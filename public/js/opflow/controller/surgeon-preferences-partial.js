/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'lodash',
    'opflow/model/procedure-profile',
    'text!opflow/view/surgeon-preferences/surgeon-preferences-panel.html',
    'text!opflow/view/surgeon-preferences/surgeon-list-template.html'
], function (
        $,
        hbr,
        select2,
        lodash,
        procedureProfile,
        preferencePanelTemplate,
        preferenceSummaryTemplate
) {

        var _cardId = null;
        var _initialized = false;

        var _metrics = null;

        var compiledPanel = hbr.compile(preferencePanelTemplate);
        var compiledSummary = hbr.compile(preferenceSummaryTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function (cardId) {
            if (_initialized) return;

            _cardId = cardId;

            $('#case-profile').on('click', '.add-pref-filter-btn', addProfileMetricFilter);
            $('#case-profile').on('click', '.remove-pref-filter-btn', removeProfileMetricFilter);
            $('#case-profile').on('change', '.surgeon-preference-filter', updateSurgeonPreferenceData);


            $('#case-profile').on('change', '.preference-metric-filter', metricQuestionChanged);

            loadPage();
        };

        var loadPage = function () {
            if (_cardId == null) return;

            procedureProfile.postSurgeonPreferences(_cardId, null, function (data) {
                $('#case-profile').html(compiledPanel(data));
                $('#surgeon-preference-data-pnl').html(compiledSummary(data));

                _metrics = data.ProcedureProfileMetrics;
            });
        };

        var refreshPage = function (answers) {
            if (_cardId == null) return;

            $('#please-wait-modal').modal('show');
            procedureProfile.postSurgeonPreferences(_cardId, answers, function (data) {
                $('#please-wait-modal').modal('hide');
                $('#surgeon-preference-data-pnl').html(compiledSummary(data));

                _metrics = data.ProcedureProfileMetrics;
            });
        };

        var addProfileMetricFilter = function (e) {
            e.preventDefault();

            var $metricRow = $('#surgeon-preference-filter-template-pnl').children().clone();
            $metricRow.appendTo('#surgeon-preference-filter-pnl');

            var $metric = $metricRow.find('.preference-metric-filter');
            var $answer = $metricRow.find('.preference-answer-filter');
            refreshMetricAnswers($metric.val(), $answer);
        };

        var removeProfileMetricFilter = function (e) {
            e.preventDefault();

            $(this).closest('.surgeon-preference-filter').remove();
            updateSurgeonPreferenceData();
        };

        var metricQuestionChanged = function (e) {
            var $select = $(this);
            var $answer = $select.closest('.surgeon-preference-filter').find('.preference-answer-filter');
            refreshMetricAnswers($select.val(), $answer);
        };

        var refreshMetricAnswers = function (metricId, $answer) {
            $answer.empty();
            $answer.append(new Option('', ''));

            var metric = _.find(_metrics, { ProcedureProfileMetricID: parseInt(metricId) });
            if (metric == null) return;

            $.each(metric.Answers, function (idx, answer) {
                $answer.append(new Option(answer.AnswerText, answer.ProcedureProfileMetricAnswerID));
            });
        };

        var updateSurgeonPreferenceData = function (e) {
            var answers = new Array();

            $.each($('#surgeon-preference-filter-pnl').find('.surgeon-preference-filter'), function (idx, dom) {
                var answerId = $(dom).find('.preference-answer-filter').val();
                if (answerId != '') answers.push(answerId);
            });

            refreshPage(answers);
        };

        // Public API
        return {
            init: init
        };
});