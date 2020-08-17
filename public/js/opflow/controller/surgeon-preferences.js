/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'opflow/model/procedure-profile',
    'text!opflow/view/surgeon-preferences/surgeon-list-template.html'
], function (
    $,
    hbr,
    select2,
    procedureProfile,
    surgeonListTemplate
) {

        var _oppId = null;
        var _cardId = null;

        var compiledSurgeonList = hbr.compile(surgeonListTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            _oppId = window.getParameterByName('oppId');
            _cardId = window.getParameterByName('cardId');
        
            refreshPage();
        };

        var refreshPage = function () {
            procedureProfile.getSurgeonPreferences(_oppId, _cardId, function (data) {
                $('#procedure-profile-name').html(data.ProcedureProfile.ProcedureProfileName);

                $('#preferences-pnl').html(compiledSurgeonList(data));
                $('#peer-pnl').html(compiledSurgeonList(data));
                $('#baseline-pnl').html(compiledSurgeonList(data));
                $('#variants-pnl').html(compiledSurgeonList(data));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});