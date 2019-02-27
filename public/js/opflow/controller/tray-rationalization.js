/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',
        'select2',
        'opflow/model/administration',
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html' ], 
    function($, hbr, moment, datepicker, select2, admin, 
        configurationHeadertemplate, configurationListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate) {

        var compiledConfigHdr = hbr.compile(configurationHeadertemplate);
        var compiledConfigList = hbr.compile(configurationListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#tray-configuration-list').on('change', '.select2', loadConfiguration);
        $('#tray-comparison-list').on('change', '.select2', loadComparison);
        $('#tray-detail-list').on('change', '.select2', loadDetail);

        refreshPage();
    };

    var refreshPage = function () {

        admin.getTrayRationalization(function(data) {
            $('#tray-configuration-header').html(compiledConfigHdr(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));

            var $selectDivs = $('.select2');
            $selectDivs.select2({width: '400px'});

            $selectDivs.on('change', function(e) {
                var $target = (e.target);

                var tab = $target.closest('.tab-pane').id;
                switch (tab) {
                    case 'config':
                        loadConfiguration();
                        break;
                    case 'compare':
                        loadComparison();
                        break;
                    case 'detail':
                        loadDetail();
                        break;
                }
            });
        });
    };

        var loadConfiguration = function() {
            var specialties = $('#config-specialty').val();
            var trays = $('#config-tray').val();
            var surgeons = $('#config-surgeon').val();
            var cards = $('#config-card').val();

            admin.trayRationalizationConfig(specialties, trays, surgeons, cards, function(data) {
                $('#tray-configuration-list').html(compiledConfigList(data));
            });
        };

        var loadComparison = function() {
            var data = {};
            $('#tray-comparison-list').html(compiledCompareList(data));
        };

        var loadDetail = function() {
            var data = {};
            $('#tray-detail-list').html(compiledDetailList(data));
        };

    // Initialize the page.
    init();

    // Public API
    return {};
});