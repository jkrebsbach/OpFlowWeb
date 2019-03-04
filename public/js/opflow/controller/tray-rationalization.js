/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/model/tray-rationalization',
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html', 
        'text!opflow/view/tray-rationalization/proposed-tray-instruments.html', 
        'text!opflow/view/tray-rationalization/manage-proposal-template.html' ], 
    function($, hbr, moment, lodash, datepicker, select2, trayRationalization, 
        configurationHeadertemplate, configurationListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate,
        proposedTrayInstruments, manageProposalTemplate) {

        var compiledConfigHdr = hbr.compile(configurationHeadertemplate);
        var compiledConfigList = hbr.compile(configurationListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);

        var compiledProposedTrayInstruments = hbr.compile(proposedTrayInstruments);
        var compiledManageProposal = hbr.compile(manageProposalTemplate);

        var surgeons = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#tray-configuration-header').on('click', '.manage-tray-btn', manageProposals);
        
        $('#tray-configuration-list').on('click', ' .add-tray-btn', addProposedTray);
        
        $('.new-tray-btn').on('click', showNewProposedTray);
        $('.existing-tray-btn').on('click', showExistingProposedTray);

        $('.add-tray-item-btn').on('click', createProposedTray);

        $('#tray-comparison-header').on('change', '.compare-select', loadComparison);
        
        $('#new-tray-modal').on('change', '.proposed-tray-select', loadProposedInstruments);

        $('#review-tray-modal').on('change', '.manage-tray-select', setupManageProposal);
        
        refreshPage();
    };

    var refreshPage = function () {

        trayRationalization.getTrayRationalization(function(data) {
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

            
            $('#tray-comparison-header .compare-tray').select2({ width: '400px' })
                .on('change', loadComparison);
            
            $('#tray-detail-header .detail-card').select2({ width: '400px' })
                .on('change', loadDetail);

            loadComparison();
            loadDetail();
        });
    };
        
        var loadProposedInstruments = function() {
            var proposedTrayId = $('.proposed-tray-select').val();

            trayRationalization.getProposedTray(proposedTrayId, function(data) {
                $('.proposed-tray-instruments').html(compiledProposedTrayInstruments(data.Instruments));
            });
        };

        var getConfigInstruments = function() {
            var instruments = new Array();
            $.each($('#tray-configuration-list .config-row'),
                function() {
                    var $row = $(this);
                    var $checkbox = $row.find('.config-item-chk');
                    if ($checkbox.prop('checked')) {
                        instruments.push({
                            InstrumentID: $row.data('instrument-id'),
                            Quantity: $row.data('quantity')
                        });
                    }
                });

            return instruments;
        };

        var addProposedTray = function(e) {
            var instruments = getConfigInstruments();

            if (instruments.length == 0) {
                alert('No instruments selected for tray');
                return;
            }

            var $modal = $('#new-tray-modal');
            $modal.find('.read-item-field').show();
            $modal.find('.edit-item-field').hide();

            $('.new-tray-name').val('');
            $modal.modal('show');

            trayRationalization.getProposedTrays(function(trays) {
                var $proposed = $modal.find('.proposed-tray-select');
                $proposed.empty();

                $.each(trays, function() {
                    $proposed.append($('<option></option')
                        .attr('value', this.TrayID)
                        .text(this.TrayName));
                });

                loadProposedInstruments();
            });
        };

        var showNewProposedTray = function(e) {
            $('#new-tray-modal').find('.read-item-field').hide();
            $('#new-tray-modal').find('.edit-item-field').show();
        };

        var showExistingProposedTray = function(e) {
            $('#new-tray-modal').find('.read-item-field').show();
            $('#new-tray-modal').find('.edit-item-field').hide();
        };

        var createProposedTray = function(e) {
            var $button = $(e.target);
            var type = $button.data('type');

            var proposedTrayId = $('.proposed-tray-select').val();
            var trayName = $('.new-tray-name').val();
            var instruments = getConfigInstruments();

            if (type == 'NEW')
                proposedTrayId = null;

            if (trayName == '') {
                alert('Please provide name for new tray');
                return;
            }

            $('#new-tray-modal').modal('hide');

            trayRationalization.addProposedTrayItems(proposedTrayId, trayName, instruments, function(data) {
                var $modal = $('#review-tray-modal');
                $modal.modal('show');
            
                trayRationalization.getProposedTrays(function(trays) {
                    var $proposed = $modal.find('.manage-tray-select');
                    $proposed.empty();

                    $proposed.append($('<option></option')
                        .attr('value', '')
                        .text('Select tray...'));

                    $.each(trays, function() {
                        $proposed.append($('<option></option')
                            .attr('value', this.TrayID)
                            .text(this.TrayName));
                    });

                    $proposed.val(data);
                    setupManageProposal();
                });
            });
        };
        
        var manageProposals = function(e) {
            var $modal = $('#review-tray-modal');
            $modal.modal('show');
            
            trayRationalization.getProposedTrays(function(trays) {
                var $proposed = $modal.find('.manage-tray-select');
                $proposed.empty();

                $proposed.append($('<option></option')
                    .attr('value', '')
                    .text('Select tray...'));

                $.each(trays, function() {
                    $proposed.append($('<option></option')
                        .attr('value', this.TrayID)
                        .text(this.TrayName));
                });
                
                $('#review-tray-modal .proposal-detail').html('Select tray...');
            });
        };

        var setupManageProposal = function() {
            var $modal = $('#review-tray-modal');
            var $proposed = $modal.find('.manage-tray-select');
            var proposedTrayId = $proposed.val();

            if (proposedTrayId == '') {
                $('#review-tray-modal .proposal-detail').html('Select tray...');
                return;
            }

            trayRationalization.getManageProposedTray(proposedTrayId, function(data) {
                $('#review-tray-modal .proposal-detail').html(compiledManageProposal(data));

                if (proposedTrayId != null) {
                    $('.manage-tray-select').val(proposedTrayId);
                }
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
                trayRationalization.surgeonCards(surgeons, function(cards) {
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

            trayRationalization.trayRationalizationConfig(specialties, trays, surgeons, cards, function(data) {
                $('#tray-configuration-list').html(compiledConfigList(data));
            });
        };

        var loadComparison = function() {
            var trayId = $('.compare-tray').val();
            var overlap = $('.compare-overlap').val();
            var buffer = $('.compare-buffer').val();

            trayRationalization.trayRationalizationCompare(trayId, overlap, buffer, function(data) {
                $('#tray-comparison-list').html(compiledCompareList(data));
            });
        };

        var loadDetail = function() {
            var cardId = $('.detail-card').val();
            
            trayRationalization.trayRationalizationDetail(cardId, function(data) {
                $('#tray-detail-list').html(compiledDetailList(data));
            });
        };

    // Initialize the page.
    init();

    // Public API
    return {};
});