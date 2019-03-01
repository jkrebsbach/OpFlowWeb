/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/model/administration',
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html' ], 
    function($, hbr, moment, lodash, datepicker, select2, admin, 
        configurationHeadertemplate, configurationListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate) {

        var compiledConfigHdr = hbr.compile(configurationHeadertemplate);
        var compiledConfigList = hbr.compile(configurationListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);

        var surgeons = null;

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
            surgeons = data.Surgeons;
            
            $('#tray-configuration-header').html(compiledConfigHdr(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));

            
            $('#tray-configuration-header .config-specialty').select2({ width: '400px' })
                .on('change', specialtyChanged);
            $('#tray-configuration-header .config-tray').select2({ width: '400px' })
                .on('change', loadConfiguration);
            $('#tray-configuration-header .config-surgeon').select2({ width: '400px' })
                .on('change', surgeonChanged);
            $('#tray-configuration-header .config-card').select2({ width: '400px' })
                .on('change', loadConfiguration);

            
            $('#tray-comparison-header .config-tray').select2({ width: '400px' })
                .on('change', loadComparison);
            
            $('#tray-detail-header .config-tray').select2({ width: '400px' })
                .on('change', loadDetail);
        });
    };

    var specialtyChanged = function(e) {
        var specialties = $(e.target).val();

        var $surgeonSelect = $('#tray-configuration-header .config-surgeon');
        $surgeonSelect.empty();

        $.each(surgeons, function() {
            var specialtyId = (this.SpecialtyID == null ? null : this.SpecialtyID.toString());

            if (specialties == null ||
                _.indexOf(specialties, specialtyId) > -1) {

                $surgeonSelect.append($('<option></option')
                    .attr('value', this.UserID)
                    .text(this.LastName + ', ' + this.FirstName));
            }
        });

        loadConfiguration();
    };

        var surgeonChanged = function(e) {
            var surgeons = $(e.target).val();

            var $cardSelect = $('#tray-configuration-header .config-card');
            $cardSelect.empty();

            loadConfiguration();

            if (surgeons == null) {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                admin.surgeonCards(surgeons, function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
            
        };

        var loadConfiguration = function() {
            var $header = $('#tray-configuration-header');
            
            var specialties = $header.find('.config-specialty').val();
            var trays = $header.find('.config-tray').val();
            var surgeons = $header.find('.config-surgeon').val();
            var cards = $header.find('.config-card').val();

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